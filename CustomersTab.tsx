import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { downloadCSV, formatBDT, formatDateShort } from '../../utils/format';

export const CustomersTab: React.FC = () => {
  const { customers, abandonedCheckouts, updateAbandonedStatus, notify } = useStore();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q)
      );
    });
  }, [customers, search]);

  const districtData = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of customers) {
      map.set(c.district, (map.get(c.district) || 0) + 1);
    }
    return Array.from(map.entries()).map(([district, count]) => ({ district, count }));
  }, [customers]);

  const handleExport = () => {
    downloadCSV(
      'neo-trendz-synthetic-customers.csv',
      ['ID', 'Name', 'Phone (Demo)', 'Email (Demo)', 'District', 'Total Orders', 'Total Spent (BDT)', 'Last Order'],
      filtered.map((c) => [c.id, c.name, c.phone, c.email, c.district, c.totalOrders, c.totalSpent, c.lastOrderDate])
    );
    notify('Exported synthetic demo customer list to CSV', 'success');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#17191D]">
            Customer Management
          </h1>
          <p className="text-sm text-[#616773] mt-1">
            All customer profiles, exports, and abandoned checkout records are synthetic demo data.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#17191D] text-white text-xs font-semibold hover:bg-[#2864F0] cursor-pointer self-start"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Synthetic CSV</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
          <div className="p-4 border-b border-[#E5E8EC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display font-semibold text-base text-[#17191D]">Customer Directory</h2>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, district..."
              className="px-3 py-1.5 rounded-lg border border-[#D8DDE3] text-xs w-full sm:w-56"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F5F6] text-[#616773] text-xs font-medium text-left">
                <tr>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">District</th>
                  <th className="px-5 py-3 text-right">Orders</th>
                  <th className="px-5 py-3 text-right">Lifetime Value</th>
                  <th className="px-5 py-3 text-right">Last Order</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F2F4]">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F9FAFB]">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#17191D]">{c.name}</p>
                      <p className="text-xs text-[#616773] tabular-nums">{c.phone}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#616773]">{c.district}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-[#17191D]">{c.totalOrders}</td>
                    <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-[#17191D]">
                      {formatBDT(c.totalSpent)}
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs text-[#616773] tabular-nums">{c.lastOrderDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-xl border border-[#E5E8EC] p-6 space-y-4">
          <div>
            <h2 className="font-display font-semibold text-base text-[#17191D]">District Breakdown</h2>
            <p className="text-xs text-[#616773]">Customer concentration across Bangladesh</p>
          </div>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={districtData} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E8EC" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#616773' }} />
                <YAxis dataKey="district" type="category" width={76} tick={{ fontSize: 11, fill: '#17191D' }} />
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="count" fill="#2864F0" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Abandoned Checkout Demo */}
      <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E8EC] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-semibold text-base text-[#17191D]">
              Abandoned Checkout Tracking (Synthetic Demo Records)
            </h2>
            <p className="text-xs text-[#616773]">
              Demonstrates cart recovery workflow using fictional sample records only.
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F4F5F6] text-[#616773] text-xs font-medium text-left">
              <tr>
                <th className="px-5 py-3">Record</th>
                <th className="px-5 py-3">District</th>
                <th className="px-5 py-3">Cart Items</th>
                <th className="px-5 py-3 text-right">Value</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F4]">
              {abandonedCheckouts.map((abn) => (
                <tr key={abn.id}>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#17191D]">{abn.customerName}</p>
                    <p className="text-xs text-[#616773] tabular-nums">{abn.phone}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#616773]">{abn.district}</td>
                  <td className="px-5 py-3.5 text-xs text-[#17191D]">{abn.productSummary}</td>
                  <td className="px-5 py-3.5 text-right font-semibold tabular-nums">{formatBDT(abn.cartValue)}</td>
                  <td className="px-5 py-3.5 text-xs text-[#616773] tabular-nums">{formatDateShort(abn.abandonedAt)}</td>
                  <td className="px-5 py-3.5 text-right">
                    <select
                      value={abn.recoveryStatus}
                      onChange={(e) =>
                        updateAbandonedStatus(abn.id, e.target.value as typeof abn.recoveryStatus)
                      }
                      className="px-2.5 py-1 rounded border border-[#D8DDE3] bg-white text-xs font-medium"
                    >
                      <option value="Pending">Pending</option>
                      <option value="SMS Simulated">SMS Simulated</option>
                      <option value="Recovered">Recovered</option>
                    </select>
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
