import React, { useState } from 'react';
import { Save, Zap } from 'lucide-react';
import { TrackingEventName } from '../../types/store';
import { useStore } from '../../context/StoreContext';
import { formatBDT, formatTimeShort } from '../../utils/format';

const STANDARD_EVENTS: TrackingEventName[] = [
  'PageView',
  'ViewContent',
  'AddToCart',
  'InitiateCheckout',
  'AddPaymentInfo',
  'Purchase',
];

export const TrackingTab: React.FC = () => {
  const { trackingConfig, updateTrackingConfig, trackingLogs, logEvent, can } = useStore();
  const [draft, setDraft] = useState(trackingConfig);
  const canEdit = can('tracking', 'edit');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateTrackingConfig(draft);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#17191D]">
          Tracking & Server-Side Events
        </h1>
        <p className="text-sm text-[#616773] mt-1">
          Simulated configuration console. No real customer information is transmitted to Meta, Google, or external endpoints.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-xl border border-[#E5E8EC] p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#17191D]">Meta Pixel ID</label>
            <input
              disabled={!canEdit}
              value={draft.metaPixelId}
              onChange={(e) => setDraft({ ...draft, metaPixelId: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[#D8DDE3] text-sm font-mono disabled:bg-[#F4F5F6]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#17191D]">Google Analytics 4 (Measurement ID)</label>
            <input
              disabled={!canEdit}
              value={draft.ga4MeasurementId}
              onChange={(e) => setDraft({ ...draft, ga4MeasurementId: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[#D8DDE3] text-sm font-mono disabled:bg-[#F4F5F6]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#17191D]">Google Tag Manager (Container ID)</label>
            <input
              disabled={!canEdit}
              value={draft.gtmContainerId}
              onChange={(e) => setDraft({ ...draft, gtmContainerId: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[#D8DDE3] text-sm font-mono disabled:bg-[#F4F5F6]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#17191D]">Meta Conversions API Token (Placeholder)</label>
            <input
              disabled={!canEdit}
              value={draft.metaCapiTokenMasked}
              onChange={(e) => setDraft({ ...draft, metaCapiTokenMasked: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[#D8DDE3] text-sm font-mono disabled:bg-[#F4F5F6]"
            />
          </div>
          <div className="md:col-span-2 space-y-1.5">
            <label className="text-xs font-semibold text-[#17191D]">Server-Side Tracking Endpoint (Simulated)</label>
            <input
              disabled={!canEdit}
              value={draft.serverSideEndpoint}
              onChange={(e) => setDraft({ ...draft, serverSideEndpoint: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-[#D8DDE3] text-sm font-mono disabled:bg-[#F4F5F6]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#F0F2F4]">
          <div className="flex flex-wrap gap-6 text-xs font-medium text-[#17191D]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                disabled={!canEdit}
                checked={draft.metaCapiEnabled}
                onChange={(e) => setDraft({ ...draft, metaCapiEnabled: e.target.checked })}
                className="accent-[#2864F0]"
              />
              <span>Meta CAPI Simulation Enabled</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                disabled={!canEdit}
                checked={draft.serverSideEnabled}
                onChange={(e) => setDraft({ ...draft, serverSideEnabled: e.target.checked })}
                className="accent-[#2864F0]"
              />
              <span>Server-Side Container Enabled</span>
            </label>
          </div>
          {canEdit && (
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2864F0] text-white text-xs font-semibold hover:bg-[#1D50CB] cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Tracking Config</span>
            </button>
          )}
        </div>
      </form>

      {/* Demo Event Trigger Bar */}
      <div className="bg-white rounded-xl border border-[#E5E8EC] p-5 space-y-3">
        <p className="text-xs font-semibold text-[#17191D] flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-[#2864F0]" />
          <span>Fire Simulated Standard Event</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {STANDARD_EVENTS.map((ev) => (
            <button
              key={ev}
              type="button"
              onClick={() =>
                logEvent(
                  ev,
                  'Admin Tracking Simulator',
                  `Manual demo trigger for ${ev}`,
                  ev === 'Purchase' ? 4950 : ev === 'ViewContent' ? 4950 : undefined
                )
              }
              className="px-3 py-1.5 rounded-lg bg-[#F4F5F6] border border-[#E5E8EC] text-xs font-mono font-medium text-[#17191D] hover:bg-[#17191D] hover:text-white transition-colors cursor-pointer"
            >
              {ev}
            </button>
          ))}
        </div>
      </div>

      {/* Event Activity Log */}
      <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E8EC] flex items-center justify-between">
          <h2 className="font-display font-semibold text-base text-[#17191D]">Demo Event Activity Log</h2>
          <span className="text-xs text-[#616773] tabular-nums">{trackingLogs.length} events recorded locally</span>
        </div>
        <div className="overflow-x-auto max-h-[380px]">
          <table className="w-full text-sm">
            <thead className="bg-[#F4F5F6] text-[#616773] text-xs font-medium text-left sticky top-0">
              <tr>
                <th className="px-5 py-3">Time</th>
                <th className="px-5 py-3">Event</th>
                <th className="px-5 py-3">Source</th>
                <th className="px-5 py-3">Detail</th>
                <th className="px-5 py-3 text-right">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F4]">
              {trackingLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#F9FAFB]">
                  <td className="px-5 py-2.5 text-xs font-mono text-[#616773] tabular-nums">
                    {formatTimeShort(log.timestamp)}
                  </td>
                  <td className="px-5 py-2.5 font-mono text-xs font-semibold text-[#2864F0]">{log.event}</td>
                  <td className="px-5 py-2.5 text-xs text-[#17191D]">{log.source}</td>
                  <td className="px-5 py-2.5 text-xs text-[#616773]">{log.detail}</td>
                  <td className="px-5 py-2.5 text-right text-xs font-semibold tabular-nums">
                    {log.value ? formatBDT(log.value) : '—'}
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
