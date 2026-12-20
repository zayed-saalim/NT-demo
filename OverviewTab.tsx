import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight } from 'lucide-react';
import { PermissionResource } from '../../types/store';
import { useStore } from '../../context/StoreContext';
import { formatBDT, formatDateShort } from '../../utils/format';

interface OverviewTabProps {
  onNavigateTab: (tab: PermissionResource) => void;
}

const SALES_SERIES = [
  { date: '13 Dec', sales: 14200, orders: 2 },
  { date: '14 Dec', sales: 8980, orders: 1 },
  { date: '15 Dec', sales: 11250, orders: 2 },
  { date: '16 Dec', sales: 9400, orders: 1 },
  { date: '17 Dec', sales: 16800, orders: 3 },
  { date: '18 Dec', sales: 15600, orders: 2 },
  { date: '19 Dec', sales: 11320, orders: 2 },
];

export const OverviewTab: React.FC<OverviewTabProps> = ({ onNavigateTab }) => {
  const { orders, products } = useStore();

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const revenue = validOrders.reduce((s, o) => s + o.totalAmount, 0);
    const grossSales = orders.reduce((s, o) => s + o.subtotal, 0);
    const pending = orders.filter((o) => o.status === 'Pending').length;
    const delivered = orders.filter((o) => o.status === 'Delivered').length;
    return { totalOrders: orders.length, grossSales, revenue, pending, delivered };
  }, [orders]);

  const bestSellers = useMemo(() => {
    const counts = new Map<string, { name: string; qty: number; rev: number }>();
    for (const order of orders) {
      if (order.status === 'Cancelled') continue;
      for (const item of order.items) {
        const cur = counts.get(item.productId) || { name: item.name, qty: 0, rev: 0 };
        cur.qty += item.quantity;
        cur.rev += item.unitPrice * item.quantity;
        counts.set(item.productId, cur);
      }
    }
    return Array.from(counts.entries())
      .map(([id, val]) => ({ id, ...val }))
      .sort((a, b) => b.rev - a.rev)
      .slice(0, 5);
  }, [orders]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#17191D]">
            Store Overview
          </h1>
          <p className="text-sm text-[#616773] mt-1">
            Live snapshot synchronized with your storefront demo state · Simulated sample data.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('products')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#17191D] text-white text-xs font-semibold hover:bg-[#2864F0] transition-colors self-start cursor-pointer"
        >
          <span>Manage Catalog ({products.length})</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Orders', value: metrics.totalOrders.toString(), sub: 'All statuses' },
          { label: 'Total Sales', value: formatBDT(metrics.grossSales), sub: 'Gross merchandise value' },
          { label: 'Net Revenue', value: formatBDT(metrics.revenue), sub: 'Excl. cancelled orders' },
          { label: 'Pending Orders', value: metrics.pending.toString(), sub: 'Awaiting confirmation' },
          { label: 'Delivered Orders', value: metrics.delivered.toString(), sub: 'Completed COD' },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-[#E5E8EC] p-5 space-y-1.5">
            <p className="text-xs font-medium text-[#616773]">{card.label}</p>
            <p className="font-display font-bold text-2xl text-[#17191D] tabular-nums">{card.value}</p>
            <p className="text-[11px] text-[#88909C]">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts + Best Sellers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-xl border border-[#E5E8EC] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display font-semibold text-base text-[#17191D]">Revenue Trend (Demo 7 Days)</h2>
              <p className="text-xs text-[#616773]">Daily BDT sales across storefront & landing pages</p>
            </div>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={SALES_SERIES} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="neoBlueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2864F0" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#2864F0" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E8EC" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#616773' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 12, fill: '#616773' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(v) => [formatBDT(Number(v ?? 0)), 'Sales']}
                  contentStyle={{ borderRadius: 8, border: '1px solid #E5E8EC', fontSize: 12 }}
                />
                <Area type="monotone" dataKey="sales" stroke="#2864F0" strokeWidth={2} fill="url(#neoBlueGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-xl border border-[#E5E8EC] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-base text-[#17191D]">Best-Selling Products</h2>
            <button
              type="button"
              onClick={() => onNavigateTab('analytics')}
              className="text-xs font-medium text-[#2864F0] hover:underline cursor-pointer"
            >
              Details
            </button>
          </div>
          <ul className="divide-y divide-[#F0F2F4]">
            {bestSellers.map((item) => (
              <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#17191D] truncate">{item.name}</p>
                  <p className="text-xs text-[#616773] tabular-nums">{item.qty} sold</p>
                </div>
                <span className="text-sm font-semibold text-[#17191D] tabular-nums shrink-0">
                  {formatBDT(item.rev)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E8EC] flex items-center justify-between">
          <h2 className="font-display font-semibold text-base text-[#17191D]">Recent Orders</h2>
          <button
            type="button"
            onClick={() => onNavigateTab('orders')}
            className="text-xs font-semibold text-[#2864F0] hover:underline cursor-pointer"
          >
            Open Order Management
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F4F5F6] text-[#616773] text-xs font-medium text-left">
              <tr>
                <th className="px-6 py-3">Order ID</th>
                <th className="px-6 py-3">Customer</th>
                <th className="px-6 py-3">District</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F4]">
              {orders.slice(0, 6).map((order) => (
                <tr key={order.id} className="hover:bg-[#F9FAFB]">
                  <td className="px-6 py-3.5 font-mono text-xs font-medium text-[#17191D]">{order.id}</td>
                  <td className="px-6 py-3.5 font-medium text-[#17191D]">{order.customerName}</td>
                  <td className="px-6 py-3.5 text-[#616773]">{order.district}</td>
                  <td className="px-6 py-3.5 text-[#616773] tabular-nums">{formatDateShort(order.createdAt)}</td>
                  <td className="px-6 py-3.5 text-xs font-semibold">
                    <span
                      className={
                        order.status === 'Delivered'
                          ? 'text-[#15803D]'
                          : order.status === 'Cancelled'
                          ? 'text-[#DC2626]'
                          : order.status === 'Confirmed'
                          ? 'text-[#2864F0]'
                          : 'text-[#B45309]'
                      }
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right font-semibold tabular-nums text-[#17191D]">
                    {formatBDT(order.totalAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
