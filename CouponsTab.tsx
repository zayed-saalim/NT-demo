import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Coupon, CouponType } from '../../types/store';
import { useStore } from '../../context/StoreContext';
import { formatBDT } from '../../utils/format';

export const CouponsTab: React.FC = () => {
  const { coupons, saveCoupon, deleteCoupon, can } = useStore();
  const [code, setCode] = useState('');
  const [type, setType] = useState<CouponType>('percent');
  const [value, setValue] = useState(10);
  const [minPurchase, setMinPurchase] = useState(2000);
  const [expiresAt, setExpiresAt] = useState('2027-06-30');
  const [description, setDescription] = useState('');

  const canCreate = can('coupons', 'create');
  const canEdit = can('coupons', 'edit');
  const canDelete = can('coupons', 'delete');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    const cleanCode = code.trim().toUpperCase();
    const newCoupon: Coupon = {
      id: `cpn-${Date.now()}`,
      code: cleanCode,
      description:
        description.trim() ||
        (type === 'free_delivery'
          ? `Free delivery on ${formatBDT(minPurchase)}+`
          : type === 'percent'
          ? `${value}% off ${formatBDT(minPurchase)}+`
          : `Flat ${formatBDT(value)} off ${formatBDT(minPurchase)}+`),
      type,
      value: type === 'free_delivery' ? 0 : value,
      minPurchase,
      expiresAt,
      active: true,
      usageCount: 0,
    };
    saveCoupon(newCoupon);
    setCode('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#17191D]">
          Coupons & Offers
        </h1>
        <p className="text-sm text-[#616773] mt-1">
          Create percentage, fixed BDT, or free delivery codes validated directly inside checkout.
        </p>
      </div>

      {canCreate && (
        <form onSubmit={handleAdd} className="bg-white rounded-xl border border-[#E5E8EC] p-5 space-y-4">
          <p className="text-xs font-semibold text-[#17191D]">Create New Coupon</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <input
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="CODE (e.g. WINTER15)"
              className="px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs font-mono uppercase"
            />
            <select
              value={type}
              onChange={(e) => setType(e.target.value as CouponType)}
              className="px-3 py-2 rounded-lg border border-[#D8DDE3] bg-white text-xs"
            >
              <option value="percent">Percentage (%)</option>
              <option value="fixed">Fixed Amount (BDT)</option>
              <option value="free_delivery">Free Delivery</option>
            </select>
            <input
              type="number"
              min={0}
              disabled={type === 'free_delivery'}
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
              placeholder="Value"
              className="px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs tabular-nums disabled:bg-[#F4F5F6]"
            />
            <input
              type="number"
              min={0}
              value={minPurchase}
              onChange={(e) => setMinPurchase(Number(e.target.value))}
              placeholder="Min BDT"
              className="px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs tabular-nums"
            />
            <input
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#2864F0] text-white text-xs font-semibold hover:bg-[#1D50CB] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F4F5F6] text-[#616773] text-xs font-medium text-left">
              <tr>
                <th className="px-5 py-3">Code</th>
                <th className="px-5 py-3">Offer</th>
                <th className="px-5 py-3 text-right">Min Purchase</th>
                <th className="px-5 py-3">Expires</th>
                <th className="px-5 py-3 text-right">Uses</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F4]">
              {coupons.map((c) => (
                <tr key={c.id} className="hover:bg-[#F9FAFB]">
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#17191D]">{c.code}</td>
                  <td className="px-5 py-3.5 text-xs text-[#4A505A]">{c.description}</td>
                  <td className="px-5 py-3.5 text-right text-xs tabular-nums">{formatBDT(c.minPurchase)}</td>
                  <td className="px-5 py-3.5 text-xs text-[#616773] tabular-nums">{c.expiresAt}</td>
                  <td className="px-5 py-3.5 text-right text-xs tabular-nums">{c.usageCount}</td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      disabled={!canEdit}
                      onClick={() => saveCoupon({ ...c, active: !c.active })}
                      className={`text-xs font-semibold cursor-pointer ${
                        c.active ? 'text-[#15803D]' : 'text-[#88909C]'
                      }`}
                    >
                      {c.active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => deleteCoupon(c.id)}
                        className="p-1.5 rounded-lg border border-[#D8DDE3] text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                        aria-label={`Delete ${c.code}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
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
