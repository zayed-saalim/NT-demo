import React from 'react';
import { CheckCircle2, Printer } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatBDT, formatDateShort } from '../../utils/format';

interface ThankYouPageProps {
  orderId: string;
}

export const ThankYouPage: React.FC<ThankYouPageProps> = ({ orderId }) => {
  const { orders, navigate, trackingConfig } = useStore();
  const order = orders.find((o) => o.id === orderId) || orders[0];

  if (!order) {
    return (
      <div className="max-w-[760px] mx-auto px-4 py-20 text-center space-y-4">
        <p className="font-display font-bold text-2xl">Order confirmed</p>
        <button
          type="button"
          onClick={() => navigate({ page: 'home' })}
          className="px-5 py-2.5 rounded-lg bg-[#17191D] text-white text-sm font-medium cursor-pointer"
        >
          Back to Storefront
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#F4F5F6] py-16">
      <div className="max-w-[780px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="bg-white rounded-xl border border-[#E5E8EC] p-8 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#F0F2F4]">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-7 h-7 text-[#16A34A] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-[#616773]">Order Confirmed · Simulated Demo Order</p>
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#17191D]">
                  Thank you, {order.customerName}
                </h1>
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D8DDE3] text-xs font-semibold text-[#17191D] hover:bg-[#F4F5F6] cursor-pointer no-print self-start"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Receipt</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <p className="text-[#616773]">Order ID</p>
              <p className="font-mono font-semibold text-[#17191D] mt-0.5">{order.id}</p>
            </div>
            <div>
              <p className="text-[#616773]">Date</p>
              <p className="font-semibold text-[#17191D] mt-0.5">{formatDateShort(order.createdAt)}</p>
            </div>
            <div>
              <p className="text-[#616773]">Payment</p>
              <p className="font-semibold text-[#17191D] mt-0.5">{order.paymentMethod}</p>
            </div>
            <div>
              <p className="text-[#616773]">District</p>
              <p className="font-semibold text-[#17191D] mt-0.5">
                {order.district} ({order.zoneLabel})
              </p>
            </div>
          </div>

          <div className="border-t border-b border-[#F0F2F4] py-4 space-y-2">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between gap-4 text-sm">
                <span className="text-[#17191D]">
                  {item.name} × {item.quantity}
                  {item.colorName ? ` · ${item.colorName}` : ''}
                </span>
                <span className="font-medium tabular-nums">{formatBDT(item.unitPrice * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-[#616773]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatBDT(order.subtotal)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-[#15803D]">
                <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                <span className="tabular-nums">-{formatBDT(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#616773]">
              <span>Delivery ({order.zoneLabel})</span>
              <span className="tabular-nums">{order.deliveryCharge === 0 ? 'Free' : formatBDT(order.deliveryCharge)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#E5E8EC] font-display font-bold text-base text-[#17191D]">
              <span>Total Cash on Delivery</span>
              <span className="tabular-nums">{formatBDT(order.totalAmount)}</span>
            </div>
          </div>

          <p className="text-xs text-[#616773]">
            Shipping to: {order.address}, {order.district} · Phone: {order.phone}
          </p>

          {/* Demo Purchase Tracking Event */}
          <div className="p-4 rounded-xl bg-[#17191D] text-white space-y-2">
            <p className="text-xs font-medium text-[#7AA3FF]">
              Demo Tracking Event Fired — Simulated Only (No External Network Calls)
            </p>
            <pre className="text-xs font-mono text-[#AEB5BF] overflow-x-auto leading-relaxed">
{JSON.stringify(
  {
    event: 'Purchase',
    currency: 'BDT',
    value: order.totalAmount,
    order_id: order.id,
    items: order.items.map((i) => ({ id: i.productId, qty: i.quantity, price: i.unitPrice })),
    pixel_id: trackingConfig.metaPixelId,
    ga4_id: trackingConfig.ga4MeasurementId,
    capi_simulated: trackingConfig.metaCapiEnabled,
  },
  null,
  2
)}
            </pre>
          </div>

          <div className="flex flex-wrap gap-3 pt-2 no-print">
            <button
              type="button"
              onClick={() => navigate({ page: 'shop' })}
              className="px-5 py-2.5 rounded-lg bg-[#17191D] text-white text-sm font-medium hover:bg-[#2864F0] transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'admin', tab: 'orders' })}
              className="px-5 py-2.5 rounded-lg border border-[#D8DDE3] text-[#17191D] text-sm font-medium hover:bg-[#F4F5F6] transition-colors cursor-pointer"
            >
              Inspect in Admin Orders
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
