import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useStore } from '../../context/StoreContext';
import { formatBDT } from '../../utils/format';

const STATUS_COLORS: Record<string, string> = {
  Pending: '#D97706',
  Confirmed: '#2864F0',
  Delivered: '#16A34A',
  Cancelled: '#DC2626',
};

export const AnalyticsTab: React.FC = () => {
  const { orders } = useStore();
  const [rangeDays, setRangeDays] = useState<'7d' | '30d' | 'all'>('30d');

  const totalRevenue = useMemo(
    () => orders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.totalAmount, 0),
    [orders]
  );

  const districtData = useMemo(() => {
    const map = new Map<string, { district: string; revenue: number; orders: number }>();
    for (const o of orders) {
      const cur = map.get(o.district) || { district: o.district, revenue: 0, orders: 0 };
      cur.orders += 1;
      if (o.status !== 'Cancelled') cur.revenue += o.totalAmount;
      map.set(o.district, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [orders]);

  const statusData = useMemo(() => {
    const map = new Map<string, number>();
    for (const o of orders) {
      map.set(o.status, (map.get(o.status) || 0) + 1);
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [orders]);

  const productSales = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; revenue: number }>();
    for (const o of orders) {
      if (o.status === 'Cancelled') continue;
      for (const item of o.items) {
        const cur = map.get(item.productId) || { name: item.name, qty: 0, revenue: 0 };
        cur.qty += item.quantity;
        cur.revenue += item.unitPrice * item.quantity;
        map.set(item.productId, cur);
      }
    }
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [orders]);

  const avgOrder = orders.length ? Math.round(totalRevenue / Math.max(1, orders.filter((o) => o.status !== 'Cancelled').length)) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#17191D]">
            Reports & Analytics
          </h1>
          <p className="text-sm text-[#616773] mt-1">
            Aggregated dynamically from demo orders across storefront and landing pages.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-white rounded-lg border border-[#E5E8EC] self-start">
          {[
            { id: '7d', label: 'Last 7 Days' },
            { id: '30d', label: 'Last 30 Days' },
            { id: 'all', label: 'All Time' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRangeDays(opt.id as typeof rangeDays)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                rangeDays === opt.id ? 'bg-[#17191D] text-white' : 'text-[#4A505A]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-[#E5E8EC] p-5">
          <p className="text-xs text-[#616773]">Total Net Revenue ({rangeDays})</p>
          <p className="font-display font-bold text-2xl text-[#17191D] tabular-nums mt-1">{formatBDT(totalRevenue)}</p>
        </div>
        <div className="bg-white rounded-xl border border-[#E5E8EC] p-5">
          <p className="text-xs text-[#616773]">Order Count ({rangeDays})</p>
          <p className="font-display font-bold text-2xl text-[#17191D] tabular-nums mt-1">{orders.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-[#E5E8EC] p-5">
          <p className="text-xs text-[#616773]">Average Order Value</p>
          <p className="font-display font-bold text-2xl text-[#17191D] tabular-nums mt-1">{formatBDT(avgOrder)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E5E8EC] p-6 space-y-4">
          <h2 className="font-display font-semibold text-base text-[#17191D]">District-Wise Revenue (BDT)</h2>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={districtData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E8EC" vertical={false} />
                <XAxis dataKey="district" tick={{ fontSize: 11, fill: '#616773' }} />
                <YAxis tick={{ fontSize: 11, fill: '#616773' }} tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v) => [formatBDT(Number(v ?? 0)), 'Revenue']} />
                <Bar dataKey="revenue" fill="#2864F0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-xl border border-[#E5E8EC] p-6 space-y-4">
          <h2 className="font-display font-semibold text-base text-[#17191D]">Order Status Breakdown</h2>
          <div className="h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={80} paddingAngle={3}>
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#AEB5BF'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 text-xs">
            {statusData.map((s) => (
              <span key={s.name} className="inline-flex items-center gap-1.5 text-[#4A505A]">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: STATUS_COLORS[s.name] }} />
                <span>{s.name}: <strong className="tabular-nums">{s.value}</strong></span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E8EC]">
          <h2 className="font-display font-semibold text-base text-[#17191D]">Product Sales Performance</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F4F5F6] text-[#616773] text-xs font-medium text-left">
              <tr>
                <th className="px-6 py-3">Product</th>
                <th className="px-6 py-3 text-right">Units Sold</th>
                <th className="px-6 py-3 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F4]">
              {productSales.map((ps) => (
                <tr key={ps.name}>
                  <td className="px-6 py-3.5 font-medium text-[#17191D]">{ps.name}</td>
                  <td className="px-6 py-3.5 text-right tabular-nums">{ps.qty}</td>
                  <td className="px-6 py-3.5 text-right font-semibold tabular-nums">{formatBDT(ps.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
