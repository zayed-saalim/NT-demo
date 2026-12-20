import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { DeliveryZone } from '../../types/store';
import { useStore } from '../../context/StoreContext';
import { formatBDT } from '../../utils/format';

export const DeliveryTab: React.FC = () => {
  const { deliveryZones, saveDeliveryZones, can } = useStore();
  const [draft, setDraft] = useState<DeliveryZone[]>(() => JSON.parse(JSON.stringify(deliveryZones)));
  const canEdit = can('delivery', 'edit');

  const updateZone = (id: string, patch: Partial<DeliveryZone>) => {
    setDraft((prev) => prev.map((z) => (z.id === id ? { ...z, ...patch } : z)));
  };

  const handleSave = () => {
    saveDeliveryZones(draft);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#17191D]">
            Delivery Charge Management
          </h1>
          <p className="text-sm text-[#616773] mt-1">
            Configure zone rates and district coverage. Changes take effect immediately inside the global checkout.
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2864F0] text-white text-xs font-semibold hover:bg-[#1D50CB] cursor-pointer self-start"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Delivery Rates</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {draft.map((zone) => (
          <div key={zone.id} className="bg-white rounded-xl border border-[#E5E8EC] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-[#17191D]">{zone.label}</h2>
              <span className="font-display font-bold text-xl text-[#2864F0] tabular-nums">
                {formatBDT(zone.charge)}
              </span>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#4A505A]">Zone Charge (BDT)</label>
              <input
                type="number"
                min={0}
                disabled={!canEdit}
                value={zone.charge}
                onChange={(e) => updateZone(zone.id, { charge: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-sm tabular-nums disabled:bg-[#F4F5F6]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#4A505A]">Estimated Delivery Window</label>
              <input
                disabled={!canEdit}
                value={zone.estimatedDays}
                onChange={(e) => updateZone(zone.id, { estimatedDays: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs disabled:bg-[#F4F5F6]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#4A505A]">Districts (comma-separated)</label>
              <textarea
                rows={4}
                disabled={!canEdit}
                value={zone.districts.join(', ')}
                onChange={(e) =>
                  updateZone(zone.id, {
                    districts: e.target.value
                      .split(',')
                      .map((d) => d.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs leading-relaxed disabled:bg-[#F4F5F6]"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
