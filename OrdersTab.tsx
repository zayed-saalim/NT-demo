import React, { useMemo, useState } from 'react';
import { Mail, MessageSquare, Printer, Truck, X } from 'lucide-react';
import { Order, OrderStatus } from '../../types/store';
import { useStore } from '../../context/StoreContext';
import { formatBDT, formatDateShort } from '../../utils/format';

const STATUS_OPTIONS: Array<'All' | OrderStatus> = ['All', 'Pending', 'Confirmed', 'Delivered', 'Cancelled'];

export const OrdersTab: React.FC = () => {
  const { orders, updateOrderStatus, updateOrderMeta, notify, can } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [courierDraft, setCourierDraft] = useState('Pathao Courier (Demo)');
  const [trackingDraft, setTrackingDraft] = useState('');

  const canEdit = can('orders', 'edit');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        o.district.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const selectedOrder: Order | undefined = orders.find((o) => o.id === selectedOrderId);

  const openDetail = (order: Order) => {
    setSelectedOrderId(order.id);
    setCourierDraft(order.courierName || 'Pathao Courier (Demo)');
    setTrackingDraft(order.trackingCode || `DEMO-${Math.floor(1000 + Math.random() * 8999)}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#17191D]">
          Order Management
        </h1>
        <p className="text-sm text-[#616773] mt-1">
          Inspect invoices, update fulfillment statuses, and test simulated courier dispatch & SMS/email alerts.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#E5E8EC] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_OPTIONS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === st ? 'bg-[#17191D] text-white' : 'bg-[#F4F5F6] text-[#4A505A] hover:text-[#17191D]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order ID, name, phone..."
          className="px-3.5 py-2 rounded-lg border border-[#D8DDE3] text-xs w-full md:w-64 focus:border-[#2864F0] focus:outline-none"
        />
      </div>

      <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F4F5F6] text-[#616773] text-xs font-medium text-left">
              <tr>
                <th className="px-5 py-3">Order ID</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">District</th>
                <th className="px-5 py-3">Source</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Total</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F4]">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-[#F9FAFB]">
                  <td className="px-5 py-3.5 font-mono text-xs font-medium text-[#17191D]">{order.id}</td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#17191D]">{order.customerName}</p>
                    <p className="text-xs text-[#616773] tabular-nums">{order.phone}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#616773]">
                    {order.district} · {order.zoneLabel}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#616773]">{order.source}</td>
                  <td className="px-5 py-3.5">
                    {canEdit ? (
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                        className="px-2.5 py-1 rounded border border-[#D8DDE3] bg-white text-xs font-semibold text-[#17191D]"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    ) : (
                      <span className="text-xs font-semibold">{order.status}</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-[#17191D]">
                    {formatBDT(order.totalAmount)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => openDetail(order)}
                      className="px-3 py-1.5 rounded-lg border border-[#D8DDE3] text-xs font-semibold text-[#17191D] hover:bg-[#F4F5F6] cursor-pointer"
                    >
                      Invoice & Dispatch
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail & Invoice Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-[#17191D]/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl border border-[#E5E8EC] w-full max-w-2xl max-h-[90vh] overflow-y-auto my-auto">
            <div className="px-6 py-4 border-b border-[#E5E8EC] flex items-center justify-between no-print">
              <div>
                <h2 className="font-display font-bold text-lg text-[#17191D]">Invoice Preview · {selectedOrder.id}</h2>
                <p className="text-xs text-[#616773]">{formatDateShort(selectedOrder.createdAt)} · {selectedOrder.paymentMethod}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8DDE3] text-xs font-semibold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button type="button" onClick={() => setSelectedOrderId(null)} className="p-1.5 rounded-lg hover:bg-[#F4F5F6] cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-[#616773] mb-1">Customer</p>
                  <p className="font-semibold text-[#17191D]">{selectedOrder.customerName}</p>
                  <p className="text-xs text-[#4A505A] tabular-nums">{selectedOrder.phone}</p>
                </div>
                <div>
                  <p className="text-xs text-[#616773] mb-1">Delivery Address</p>
                  <p className="text-xs text-[#17191D] leading-relaxed">
                    {selectedOrder.address}, {selectedOrder.district} ({selectedOrder.zoneLabel})
                  </p>
                  {selectedOrder.notes && <p className="text-xs text-[#616773] mt-1">Note: {selectedOrder.notes}</p>}
                </div>
              </div>

              <div className="border-t border-b border-[#E5E8EC] py-4 space-y-2">
                {selectedOrder.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span>
                      {item.name} × {item.quantity} {item.colorName ? `(${item.colorName})` : ''}
                    </span>
                    <span className="font-medium tabular-nums">{formatBDT(item.unitPrice * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1 text-sm">
                <div className="flex justify-between text-[#616773]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatBDT(selectedOrder.subtotal)}</span>
                </div>
                {selectedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-[#15803D]">
                    <span>Discount</span>
                    <span className="tabular-nums">-{formatBDT(selectedOrder.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#616773]">
                  <span>Delivery Charge</span>
                  <span className="tabular-nums">{formatBDT(selectedOrder.deliveryCharge)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E5E8EC] font-display font-bold text-base">
                  <span>Grand Total (COD)</span>
                  <span className="tabular-nums">{formatBDT(selectedOrder.totalAmount)}</span>
                </div>
              </div>

              {/* Simulated Courier & Notifications */}
              <div className="p-4 rounded-xl bg-[#F4F5F6] border border-[#E5E8EC] space-y-4 no-print">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#17191D] flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#2864F0]" />
                    <span>Courier Integration (Simulated — No Live API)</span>
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={courierDraft}
                    onChange={(e) => setCourierDraft(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-[#D8DDE3] bg-white text-xs"
                  >
                    <option>Pathao Courier (Demo)</option>
                    <option>Steadfast (Demo)</option>
                    <option>RedX (Demo)</option>
                  </select>
                  <input
                    value={trackingDraft}
                    onChange={(e) => setTrackingDraft(e.target.value)}
                    placeholder="Tracking ID"
                    className="px-3 py-2 rounded-lg border border-[#D8DDE3] bg-white text-xs font-mono"
                  />
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() => {
                      updateOrderMeta(selectedOrder.id, {
                        courierName: courierDraft,
                        trackingCode: trackingDraft,
                        status: selectedOrder.status === 'Pending' ? 'Confirmed' : selectedOrder.status,
                      });
                      notify(`Assigned ${courierDraft} (${trackingDraft}) — simulated`, 'success');
                    }}
                    className="px-3 py-2 rounded-lg bg-[#17191D] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    Assign Courier
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E5E8EC]">
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() => {
                      updateOrderMeta(selectedOrder.id, { smsSent: true });
                      notify('Simulated SMS confirmation logged', 'success');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#D8DDE3] text-xs font-medium cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#2864F0]" />
                    <span>{selectedOrder.smsSent ? 'SMS Logged (Demo)' : 'Simulate SMS Alert'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() => {
                      updateOrderMeta(selectedOrder.id, { emailSent: true });
                      notify('Simulated email receipt logged', 'success');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#D8DDE3] text-xs font-medium cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#2864F0]" />
                    <span>{selectedOrder.emailSent ? 'Email Logged (Demo)' : 'Simulate Email Invoice'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
