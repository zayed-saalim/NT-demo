import React, { useMemo, useState } from 'react';
import { Minus, Plus, Check, Tag } from 'lucide-react';
import { CartItem, UpsellOfferType } from '../../types/store';
import { useStore } from '../../context/StoreContext';
import { formatBDT } from '../../utils/format';
import { NeoImage } from '../ui/NeoImage';

interface GlobalCheckoutProps {
  /** Optional direct item override when embedded on a Product Page or Landing Page */
  initialItems?: CartItem[];
  sourceLabel?: string;
  compact?: boolean;
  onOrderComplete?: () => void;
}

export const GlobalCheckout: React.FC<GlobalCheckoutProps> = ({
  initialItems,
  sourceLabel = 'Storefront Checkout',
  compact = false,
  onOrderComplete,
}) => {
  const {
    cart,
    products,
    coupons,
    allDistricts,
    getDeliveryForDistrict,
    placeOrder,
    clearCart,
    navigate,
    logEvent,
    notify,
  } = useStore();

  const isDirectMode = Boolean(initialItems && initialItems.length > 0);
  const [localItems, setLocalItems] = useState<CartItem[]>(() => initialItems || []);
  const activeItems = isDirectMode ? localItems : cart;

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState(allDistricts[0] || 'Dhaka');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState<string>('');
  const [couponFeedback, setCouponFeedback] = useState<string>('');
  const [includeUpsell, setIncludeUpsell] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Detect eligible upsell from the primary item
  const primaryProduct = useMemo(() => {
    const first = activeItems[0];
    return first ? products.find((p) => p.id === first.productId) : undefined;
  }, [activeItems, products]);

  const upsellOffer = useMemo(() => {
    if (!primaryProduct || primaryProduct.upsellProductId === 'none' || primaryProduct.upsellOfferType === 'none') {
      return null;
    }
    const upsellProduct = products.find((p) => p.id === primaryProduct.upsellProductId);
    if (!upsellProduct) return null;
    return {
      product: upsellProduct,
      offerType: primaryProduct.upsellOfferType as UpsellOfferType,
      discountPercent: primaryProduct.upsellDiscountPercent || 0,
    };
  }, [primaryProduct, products]);

  const deliveryInfo = useMemo(() => getDeliveryForDistrict(district), [district, getDeliveryForDistrict]);

  const baseSubtotal = activeItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const upsellRawPrice = includeUpsell && upsellOffer ? upsellOffer.product.price : 0;

  let upsellDiscount = 0;
  let upsellFreeDelivery = false;
  if (includeUpsell && upsellOffer) {
    if (upsellOffer.offerType === 'percent_discount') {
      upsellDiscount = Math.round((upsellOffer.product.price * upsellOffer.discountPercent) / 100);
    } else if (upsellOffer.offerType === 'free_delivery') {
      upsellFreeDelivery = true;
    } else if (upsellOffer.offerType === 'buy2_get1') {
      // Demo rule: if base qty >= 2, upsell add-on is free; otherwise 33% bundle credit
      const totalBaseQty = activeItems.reduce((s, i) => s + i.quantity, 0);
      upsellDiscount =
        totalBaseQty >= 2 ? upsellOffer.product.price : Math.round(upsellOffer.product.price * 0.33);
    }
  }

  const combinedSubtotal = baseSubtotal + upsellRawPrice;

  const activeCoupon = useMemo(
    () => coupons.find((c) => c.code.toUpperCase() === appliedCouponCode.toUpperCase() && c.active),
    [coupons, appliedCouponCode]
  );

  let couponDiscount = 0;
  let couponFreeDelivery = false;
  if (activeCoupon && combinedSubtotal >= activeCoupon.minPurchase) {
    if (activeCoupon.type === 'percent') {
      couponDiscount = Math.round((combinedSubtotal * activeCoupon.value) / 100);
    } else if (activeCoupon.type === 'fixed') {
      couponDiscount = activeCoupon.value;
    } else if (activeCoupon.type === 'free_delivery') {
      couponFreeDelivery = true;
    }
  }

  const totalDiscount = Math.min(combinedSubtotal, upsellDiscount + couponDiscount);
  const effectiveDelivery = upsellFreeDelivery || couponFreeDelivery ? 0 : deliveryInfo.charge;
  const grandTotal = Math.max(0, combinedSubtotal - totalDiscount + effectiveDelivery);

  const handleQty = (key: string, delta: number) => {
    if (isDirectMode) {
      setLocalItems((prev) =>
        prev.map((item) =>
          item.key === key ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
        )
      );
    }
  };

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponFeedback('Enter a coupon code.');
      return;
    }
    const found = coupons.find((c) => c.code.toUpperCase() === code && c.active);
    if (!found) {
      setCouponFeedback('Code not found or inactive.');
      setAppliedCouponCode('');
      return;
    }
    if (combinedSubtotal < found.minPurchase) {
      setCouponFeedback(`Requires minimum order of ${formatBDT(found.minPurchase)}.`);
      setAppliedCouponCode('');
      return;
    }
    setAppliedCouponCode(found.code);
    setCouponFeedback(`Applied ${found.code} — ${found.description}`);
    notify(`Coupon ${found.code} applied`, 'success');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!customerName.trim()) nextErrors.customerName = 'Please enter your full name.';
    if (!/^01\d{9}$/.test(phone.replace(/[-\s]/g, ''))) {
      nextErrors.phone = 'Enter a valid 11-digit BD number (e.g. 01700000000).';
    }
    if (address.trim().length < 8) nextErrors.address = 'Please enter your complete delivery address.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    logEvent('InitiateCheckout', sourceLabel, `District: ${district}`, grandTotal);
    logEvent('AddPaymentInfo', sourceLabel, 'Selected Cash on Delivery', grandTotal);

    const orderItems = activeItems.map((item) => {
      const prod = products.find((p) => p.id === item.productId);
      return {
        productId: item.productId,
        name: prod?.name || 'Product',
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        colorName: item.colorName,
        size: item.size,
      };
    });

    if (includeUpsell && upsellOffer) {
      orderItems.push({
        productId: upsellOffer.product.id,
        name: upsellOffer.product.name,
        quantity: 1,
        unitPrice: upsellOffer.product.price,
        colorName: upsellOffer.product.colorVariants[0]?.name,
        size: upsellOffer.product.sizes[0],
      });
    }

    const created = placeOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      district,
      zoneLabel: deliveryInfo.zoneLabel,
      notes: notes.trim() || undefined,
      paymentMethod: 'Cash on Delivery',
      items: orderItems,
      subtotal: combinedSubtotal,
      discountAmount: totalDiscount,
      deliveryCharge: effectiveDelivery,
      totalAmount: grandTotal,
      couponCode: activeCoupon?.code,
      source: sourceLabel,
    });

    if (!isDirectMode) {
      clearCart();
    }
    onOrderComplete?.();
    navigate({ page: 'thank_you', orderId: created.id });
  };

  if (activeItems.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-[#E5E8EC] p-10 text-center space-y-3">
        <p className="font-display font-semibold text-lg text-[#17191D]">No items ready for checkout</p>
        <p className="text-sm text-[#616773]">Add at least one item to your bag to continue.</p>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop' })}
          className="px-5 py-2.5 rounded-lg bg-[#17191D] text-white text-sm font-medium hover:bg-[#2864F0] transition-colors cursor-pointer"
        >
          Shop Collection
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`grid grid-cols-1 lg:grid-cols-12 gap-8 ${compact ? '' : 'items-start'}`}
      noValidate
    >
      {/* Left: Customer & Delivery Form */}
      <div className="lg:col-span-7 bg-white rounded-xl border border-[#E5E8EC] p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <h2 className="font-display font-semibold text-xl text-[#17191D]">Delivery Information</h2>
          <p className="text-xs text-[#616773]">
            Demo checkout — no real payment is charged and no real customer data leaves this browser.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#17191D]" htmlFor="co-name">
              Customer Name *
            </label>
            <input
              id="co-name"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Arafat Hossain"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDE3] text-sm focus:border-[#2864F0] focus:outline-none"
            />
            {errors.customerName && <p className="text-xs text-[#DC2626]">{errors.customerName}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#17191D]" htmlFor="co-phone">
              Phone Number *
            </label>
            <input
              id="co-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01700000000"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDE3] text-sm tabular-nums focus:border-[#2864F0] focus:outline-none"
            />
            {errors.phone && <p className="text-xs text-[#DC2626]">{errors.phone}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#17191D]" htmlFor="co-district">
              District *
            </label>
            <select
              id="co-district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDE3] bg-white text-sm focus:border-[#2864F0] focus:outline-none"
            >
              {allDistricts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <p className="text-xs text-[#616773]">
              Zone: {deliveryInfo.zoneLabel} · {formatBDT(deliveryInfo.charge)} · Est. {deliveryInfo.estimatedDays}
            </p>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-[#17191D]">Payment Method</span>
            <button
              type="button"
              onClick={() => {
                logEvent('AddPaymentInfo', sourceLabel, 'Cash on Delivery confirmed', grandTotal);
              }}
              className="w-full px-3.5 py-2.5 rounded-lg border text-left text-sm flex items-center justify-between cursor-pointer border-[#2864F0] bg-[#2864F0]/5 text-[#17191D] font-medium"
            >
              <span>Cash on Delivery</span>
              <Check className="w-4 h-4 text-[#2864F0]" />
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#17191D]" htmlFor="co-address">
            Full Address *
          </label>
          <textarea
            id="co-address"
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="House, Road, Block, Area / Thana"
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDE3] text-sm focus:border-[#2864F0] focus:outline-none resize-none"
          />
          {errors.address && <p className="text-xs text-[#DC2626]">{errors.address}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#17191D]" htmlFor="co-notes">
            Additional Notes (Optional)
          </label>
          <input
            id="co-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Preferred delivery window or landmark"
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDE3] text-sm focus:border-[#2864F0] focus:outline-none"
          />
        </div>

        {/* Optional Upsell Offer */}
        {upsellOffer && (
          <div className="p-4 rounded-xl bg-[#F4F5F6] border border-[#D8DDE3] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#2864F0]">
                Optional Add-On Offer
                {upsellOffer.offerType === 'free_delivery'
                  ? ' · Free Delivery Unlocked'
                  : upsellOffer.offerType === 'percent_discount'
                  ? ` · Save ${upsellOffer.discountPercent}%`
                  : ' · Buy 2 Get 1 Free Bundle'}
              </span>
            </div>
            <label className="flex items-center gap-4 cursor-pointer">
              <input
                type="checkbox"
                checked={includeUpsell}
                onChange={(e) => setIncludeUpsell(e.target.checked)}
                className="w-4 h-4 accent-[#2864F0]"
              />
              <div className="w-12 h-12 rounded-lg overflow-hidden bg-white shrink-0">
                <NeoImage src={upsellOffer.product.images[0]} alt={upsellOffer.product.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#17191D] truncate">{upsellOffer.product.name}</p>
                <p className="text-xs text-[#616773] tabular-nums">
                  Add for{' '}
                  {upsellOffer.offerType === 'percent_discount'
                    ? formatBDT(Math.round(upsellOffer.product.price * (1 - upsellOffer.discountPercent / 100)))
                    : upsellOffer.offerType === 'free_delivery'
                    ? `${formatBDT(upsellOffer.product.price)} + Free Shipping`
                    : `${formatBDT(upsellOffer.product.price)} (Free when ordering 2+ items, else 33% off)`}
                </p>
              </div>
            </label>
          </div>
        )}
      </div>

      {/* Right: Order Summary */}
      <div className="lg:col-span-5 bg-white rounded-xl border border-[#E5E8EC] p-6 sm:p-8 space-y-5">
        <h3 className="font-display font-semibold text-lg text-[#17191D]">Order Summary</h3>

        <ul className="divide-y divide-[#F0F2F4]">
          {activeItems.map((item) => {
            const product = products.find((p) => p.id === item.productId);
            return (
              <li key={item.key} className="py-3 flex gap-3 items-center">
                <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#F4F5F6] shrink-0">
                  <NeoImage src={product?.images[0]} alt={product?.name || 'Item'} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#17191D] truncate">{product?.name || 'Product'}</p>
                  <p className="text-xs text-[#616773]">
                    {[item.colorName, item.size].filter(Boolean).join(' · ') || 'Standard'}
                  </p>
                  {isDirectMode ? (
                    <div className="mt-1 inline-flex items-center border border-[#D8DDE3] rounded">
                      <button type="button" onClick={() => handleQty(item.key, -1)} className="px-1.5 py-0.5 cursor-pointer">
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 text-xs tabular-nums">{item.quantity}</span>
                      <button type="button" onClick={() => handleQty(item.key, 1)} className="px-1.5 py-0.5 cursor-pointer">
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-[#616773] tabular-nums">Qty {item.quantity}</p>
                  )}
                </div>
                <span className="text-sm font-semibold text-[#17191D] tabular-nums shrink-0">
                  {formatBDT(item.unitPrice * item.quantity)}
                </span>
              </li>
            );
          })}
          {includeUpsell && upsellOffer && (
            <li className="py-3 flex gap-3 items-center">
              <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#F4F5F6] shrink-0">
                <NeoImage src={upsellOffer.product.images[0]} alt={upsellOffer.product.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#17191D] truncate">{upsellOffer.product.name}</p>
                <p className="text-xs text-[#2864F0]">Upsell Add-on · Qty 1</p>
              </div>
              <span className="text-sm font-semibold text-[#17191D] tabular-nums shrink-0">
                {formatBDT(upsellOffer.product.price)}
              </span>
            </li>
          )}
        </ul>

        {/* Coupon Input */}
        <div className="pt-2 border-t border-[#F0F2F4] space-y-2">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="w-3.5 h-3.5 text-[#88909C] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Coupon code (e.g. NEO10)"
                className="w-full pl-8 pr-3 py-2 rounded-lg border border-[#D8DDE3] text-xs uppercase tracking-wide focus:border-[#2864F0] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={applyCoupon}
              className="px-4 py-2 rounded-lg bg-[#17191D] text-white text-xs font-medium hover:bg-[#30343B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Apply
            </button>
          </div>
          {couponFeedback && (
            <p className={`text-xs ${appliedCouponCode ? 'text-[#15803D]' : 'text-[#616773]'}`}>
              {couponFeedback}
            </p>
          )}
        </div>

        {/* Totals */}
        <div className="space-y-2 pt-3 border-t border-[#F0F2F4] text-sm">
          <div className="flex justify-between text-[#616773]">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatBDT(combinedSubtotal)}</span>
          </div>
          {totalDiscount > 0 && (
            <div className="flex justify-between text-[#15803D]">
              <span>Discounts {activeCoupon ? `(${activeCoupon.code})` : ''}</span>
              <span className="tabular-nums">-{formatBDT(totalDiscount)}</span>
            </div>
          )}
          <div className="flex justify-between text-[#616773]">
            <span>Delivery ({deliveryInfo.zoneLabel})</span>
            <span className="tabular-nums">
              {effectiveDelivery === 0 ? 'Free' : formatBDT(effectiveDelivery)}
            </span>
          </div>
          <div className="flex justify-between pt-3 border-t border-[#E5E8EC] text-base font-display font-bold text-[#17191D]">
            <span>Total Payable</span>
            <span className="tabular-nums">{formatBDT(grandTotal)}</span>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3.5 px-6 rounded-lg bg-[#2864F0] text-white text-sm font-semibold hover:bg-[#1D50CB] transition-colors cursor-pointer"
        >
          Confirm Order · {formatBDT(grandTotal)}
        </button>
      </div>
    </form>
  );
};
