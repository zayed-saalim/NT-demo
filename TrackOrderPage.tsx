import React, { useState } from 'react';
import { CheckCircle2, Clock, Package, Search, Truck, XCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Order } from '../../types/store';
import { formatBDT, formatDateShort } from '../../utils/format';

export const TrackOrderPage: React.FC = () => {
  const { orders, navigate } = useStore();
  const [orderIdInput, setOrderIdInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [matchedOrder, setMatchedOrder] = useState<Order | null>(null);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = orderIdInput.trim().toLowerCase();
    const cleanPhone = phoneInput.replace(/[-\s]/g, '');

    const found = orders.find((o) => {
      const idMatch = cleanId ? o.id.toLowerCase() === cleanId : false;
      const phoneMatch = cleanPhone ? o.phone.replace(/[-\s]/g, '') === cleanPhone : false;
      if (cleanId && cleanPhone) return idMatch && phoneMatch;
      return idMatch || phoneMatch;
    });

    setMatchedOrder(found || null);
    setHasSearched(true);
  };

  const quickDemoOrder = (order: Order) => {
    setOrderIdInput(order.id);
    setPhoneInput(order.phone);
    setMatchedOrder(order);
    setHasSearched(true);
  };

  const steps = [
    { key: 'Pending', label: 'Order Placed', desc: 'Awaiting phone confirmation' },
    { key: 'Confirmed', label: 'Confirmed & Packed', desc: 'Handed to courier partner' },
    { key: 'Delivered', label: 'Delivered', desc: 'Cash on Delivery completed' },
  ];

  const activeStepIndex =
    matchedOrder?.status === 'Delivered'
      ? 2
      : matchedOrder?.status === 'Confirmed'
      ? 1
      : matchedOrder?.status === 'Pending'
      ? 0
      : -1;

  return (
    <div className="bg-[#F4F5F6] min-h-[70vh] py-12">
      <div className="max-w-[920px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="space-y-2 text-center">
          <p className="text-xs font-semibold text-[#2864F0]">Real-Time Demo Tracking</p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-[#17191D]">
            Track Your Order
          </h1>
          <p className="text-sm text-[#616773] max-w-lg mx-auto">
            Enter your order number or mobile number used at checkout to inspect your Cash on Delivery dispatch status.
          </p>
        </div>

        <form
          onSubmit={handleTrack}
          className="bg-white rounded-xl border border-[#E5E8EC] p-6 sm:p-8 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="track-id" className="block text-xs font-semibold text-[#17191D]">
                Order Number
              </label>
              <input
                id="track-id"
                type="text"
                value={orderIdInput}
                onChange={(e) => setOrderIdInput(e.target.value)}
                placeholder="e.g. NT-2026-1085"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDE3] text-sm font-mono focus:border-[#2864F0] focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="track-phone" className="block text-xs font-semibold text-[#17191D]">
                Mobile Number
              </label>
              <input
                id="track-phone"
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="e.g. 01819-000208"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDE3] text-sm tabular-nums focus:border-[#2864F0] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#616773]">
              <span>Try demo order:</span>
              {orders.slice(0, 3).map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => quickDemoOrder(o)}
                  className="font-mono font-medium text-[#2864F0] hover:underline cursor-pointer"
                >
                  {o.id}
                </button>
              ))}
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-[#2864F0] text-white text-sm font-semibold hover:bg-[#1D50CB] transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>Track Order</span>
            </button>
          </div>
        </form>

        {hasSearched && !matchedOrder && (
          <div className="bg-white rounded-xl border border-[#E5E8EC] p-10 text-center space-y-3">
            <Package className="w-9 h-9 text-[#AEB5BF] mx-auto" strokeWidth={1.5} />
            <h2 className="font-display font-semibold text-lg text-[#17191D]">No matching order found</h2>
            <p className="text-sm text-[#616773]">
              Double-check your Order ID or phone number, or select one of the demo order IDs above.
            </p>
          </div>
        )}

        {matchedOrder && (
          <div className="bg-white rounded-xl border border-[#E5E8EC] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#F0F2F4]">
              <div>
                <p className="text-xs text-[#616773]">
                  Order Placed {formatDateShort(matchedOrder.createdAt)} · {matchedOrder.paymentMethod}
                </p>
                <h2 className="font-display font-bold text-2xl text-[#17191D] font-mono mt-0.5">
                  {matchedOrder.id}
                </h2>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs text-[#616773]">Current Status</p>
                <p
                  className={`text-sm font-bold mt-0.5 inline-flex items-center gap-1.5 ${
                    matchedOrder.status === 'Delivered'
                      ? 'text-[#15803D]'
                      : matchedOrder.status === 'Cancelled'
                      ? 'text-[#DC2626]'
                      : matchedOrder.status === 'Confirmed'
                      ? 'text-[#2864F0]'
                      : 'text-[#B45309]'
                  }`}
                >
                  {matchedOrder.status === 'Delivered' ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : matchedOrder.status === 'Cancelled' ? (
                    <XCircle className="w-4 h-4" />
                  ) : matchedOrder.status === 'Confirmed' ? (
                    <Truck className="w-4 h-4" />
                  ) : (
                    <Clock className="w-4 h-4" />
                  )}
                  <span>{matchedOrder.status}</span>
                </p>
              </div>
            </div>

            {matchedOrder.status !== 'Cancelled' ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {steps.map((step, idx) => {
                  const done = idx <= activeStepIndex;
                  return (
                    <div
                      key={step.key}
                      className={`p-4 rounded-xl border ${
                        done
                          ? 'bg-[#2864F0]/5 border-[#2864F0]/30'
                          : 'bg-[#F4F5F6] border-[#E5E8EC] opacity-65'
                      }`}
                    >
                      <p className="text-xs font-mono text-[#616773]">Step 0{idx + 1}</p>
                      <p className={`font-display font-semibold text-sm mt-1 ${done ? 'text-[#17191D]' : 'text-[#616773]'}`}>
                        {step.label}
                      </p>
                      <p className="text-xs text-[#616773] mt-0.5">{step.desc}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
                This demo order was marked as Cancelled before dispatch.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[#F0F2F4] text-sm">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#17191D]">Recipient & Courier</p>
                <p className="text-xs text-[#4A505A]">
                  {matchedOrder.customerName} · {matchedOrder.phone}
                </p>
                <p className="text-xs text-[#616773]">
                  {matchedOrder.address}, {matchedOrder.district} ({matchedOrder.zoneLabel})
                </p>
                <p className="text-xs text-[#616773] pt-1">
                  Courier: <span className="font-medium text-[#17191D]">{matchedOrder.courierName || 'Unassigned'}</span>
                  {matchedOrder.trackingCode ? ` · Code: ${matchedOrder.trackingCode}` : ''}
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#17191D]">Items Summary</p>
                {matchedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-xs text-[#4A505A]">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span className="tabular-nums font-medium">{formatBDT(item.unitPrice * item.quantity)}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-2 border-t border-[#F0F2F4] text-sm font-bold text-[#17191D]">
                  <span>Total Payable</span>
                  <span className="tabular-nums">{formatBDT(matchedOrder.totalAmount)}</span>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigate({ page: 'shop' })}
                className="text-xs font-semibold text-[#2864F0] hover:underline cursor-pointer"
              >
                Continue shopping at NEO TRENDZ
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
