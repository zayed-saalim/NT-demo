import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatDateShort, formatTimeShort } from '../../utils/format';

export const SecurityTab: React.FC = () => {
  const { securityState, updateSecurityState, addSecurityLog, notify, can } = useStore();
  const [blockType, setBlockType] = useState<'IP' | 'Phone'>('IP');
  const [blockValue, setBlockValue] = useState('');
  const [blockReason, setBlockReason] = useState('');

  const canEdit = can('security', 'edit');

  const toggle = (field: 'twoFactorEnabled' | 'sslEnabled' | 'firewallEnabled' | 'spamProtectionEnabled') => {
    if (!canEdit) return;
    const nextVal = !securityState[field];
    updateSecurityState({ ...securityState, [field]: nextVal });
    addSecurityLog(`Set ${field} to ${nextVal ? 'Enabled' : 'Disabled'} (simulated)`);
  };

  const addBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockValue.trim() || !canEdit) return;
    updateSecurityState({
      ...securityState,
      blocklist: [
        {
          id: `blk-${Date.now()}`,
          type: blockType,
          value: blockValue.trim(),
          reason: blockReason.trim() || 'Synthetic demo rule',
          blockedAt: new Date().toISOString().slice(0, 10),
        },
        ...securityState.blocklist,
      ],
    });
    addSecurityLog(`Added synthetic ${blockType} block rule: ${blockValue.trim()}`, 'Warning');
    setBlockValue('');
    setBlockReason('');
    notify('Demo blocklist updated (fictional record)', 'success');
  };

  const removeBlock = (id: string) => {
    if (!canEdit) return;
    updateSecurityState({
      ...securityState,
      blocklist: securityState.blocklist.filter((b) => b.id !== id),
    });
    notify('Removed demo blocklist entry', 'neutral');
  };

  const runDemoBackup = () => {
    updateSecurityState({ ...securityState, lastBackupAt: new Date().toISOString() });
    addSecurityLog('Executed simulated database snapshot backup');
    notify('Simulated backup timestamp updated', 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#17191D]">
          Security & Privacy Console
        </h1>
        <p className="text-sm text-[#616773] mt-1">
          Simulated security readiness interface using fictional records. Real auth, encrypted storage, WAF, and backups must be provisioned before production launch.
        </p>
      </div>

      {/* Protection Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { key: 'twoFactorEnabled' as const, label: 'Two-Factor Auth (2FA)', desc: 'Simulated admin login step' },
          { key: 'sslEnabled' as const, label: 'SSL / TLS Status', desc: 'HTTPS transport enforced in prod' },
          { key: 'firewallEnabled' as const, label: 'Web Firewall (WAF)', desc: 'Simulated request filtering' },
          { key: 'spamProtectionEnabled' as const, label: 'Spam Protection', desc: 'Checkout rate limit demo' },
        ].map((ctrl) => (
          <div key={ctrl.key} className="bg-white rounded-xl border border-[#E5E8EC] p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <p className="font-display font-semibold text-sm text-[#17191D]">{ctrl.label}</p>
              <button
                type="button"
                disabled={!canEdit}
                onClick={() => toggle(ctrl.key)}
                className={`text-xs font-semibold cursor-pointer ${
                  securityState[ctrl.key] ? 'text-[#15803D]' : 'text-[#88909C]'
                }`}
              >
                {securityState[ctrl.key] ? 'On' : 'Off'}
              </button>
            </div>
            <p className="text-xs text-[#616773]">{ctrl.desc}</p>
          </div>
        ))}
      </div>

      {/* Login Attempts + Backup */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#E5E8EC] p-6 space-y-4">
          <h2 className="font-display font-semibold text-base text-[#17191D]">Login & Password Policy (Demo)</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold">Max Login Attempts</label>
              <input
                type="number"
                min={3}
                max={10}
                disabled={!canEdit}
                value={securityState.maxLoginAttempts}
                onChange={(e) =>
                  updateSecurityState({ ...securityState, maxLoginAttempts: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-sm tabular-nums"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Lockout Window (min)</label>
              <input
                type="number"
                min={5}
                max={60}
                disabled={!canEdit}
                value={securityState.lockoutMinutes}
                onChange={(e) =>
                  updateSecurityState({ ...securityState, lockoutMinutes: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-sm tabular-nums"
              />
            </div>
          </div>
          <p className="text-xs text-[#616773]">
            Production note: Enforce salted password hashing (Argon2/bcrypt), session rotation, and hardware-backed 2FA keys.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-[#E5E8EC] p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-1.5">
            <h2 className="font-display font-semibold text-base text-[#17191D]">Backup Status (Simulated)</h2>
            <p className="text-xs text-[#616773]">Schedule: {securityState.backupSchedule}</p>
            <p className="text-xs text-[#17191D] tabular-nums">
              Last snapshot: {formatDateShort(securityState.lastBackupAt)} · {formatTimeShort(securityState.lastBackupAt)}
            </p>
          </div>
          <button
            type="button"
            disabled={!canEdit}
            onClick={runDemoBackup}
            className="self-start px-4 py-2 rounded-lg bg-[#17191D] text-white text-xs font-semibold hover:bg-[#2864F0] cursor-pointer disabled:opacity-40"
          >
            Simulate Backup Snapshot
          </button>
        </div>
      </div>

      {/* Synthetic IP / Phone Blocklist */}
      <div className="bg-white rounded-xl border border-[#E5E8EC] p-6 space-y-4">
        <div>
          <h2 className="font-display font-semibold text-base text-[#17191D]">
            Mobile & IP Blocking (Synthetic Demo Records)
          </h2>
          <p className="text-xs text-[#616773]">Use fictional test entries only (e.g. RFC 5737 range 203.0.113.x).</p>
        </div>
        {canEdit && (
          <form onSubmit={addBlock} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <select
              value={blockType}
              onChange={(e) => setBlockType(e.target.value as 'IP' | 'Phone')}
              className="px-3 py-2 rounded-lg border border-[#D8DDE3] bg-white text-xs"
            >
              <option value="IP">IP Address</option>
              <option value="Phone">Mobile Number</option>
            </select>
            <input
              required
              value={blockValue}
              onChange={(e) => setBlockValue(e.target.value)}
              placeholder={blockType === 'IP' ? 'e.g. 203.0.113.99' : 'e.g. 01700-000999'}
              className="px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs font-mono"
            />
            <input
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder="Reason (optional)"
              className="px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#17191D] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Demo Block</span>
            </button>
          </form>
        )}

        <div className="divide-y divide-[#F0F2F4] border-t border-[#F0F2F4]">
          {securityState.blocklist.map((entry) => (
            <div key={entry.id} className="py-3 flex items-center justify-between gap-4 text-xs">
              <div>
                <span className="font-mono font-semibold text-[#17191D]">{entry.value}</span>
                <span className="text-[#616773] ml-2">({entry.type}) · {entry.reason} · {entry.blockedAt}</span>
              </div>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => removeBlock(entry.id)}
                  className="text-[#DC2626] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Activity Logs */}
      <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E8EC]">
          <h2 className="font-display font-semibold text-base text-[#17191D]">User Activity Logs</h2>
        </div>
        <div className="overflow-x-auto max-h-[300px]">
          <table className="w-full text-sm">
            <thead className="bg-[#F4F5F6] text-[#616773] text-xs font-medium text-left sticky top-0">
              <tr>
                <th className="px-5 py-3">Actor</th>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">IP (Masked)</th>
                <th className="px-5 py-3 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F4]">
              {securityState.activityLogs.map((log) => (
                <tr key={log.id}>
                  <td className="px-5 py-2.5 text-xs font-medium text-[#17191D]">{log.actor}</td>
                  <td className={`px-5 py-2.5 text-xs ${log.severity === 'Warning' ? 'text-[#B45309]' : 'text-[#4A505A]'}`}>
                    {log.action}
                  </td>
                  <td className="px-5 py-2.5 text-xs font-mono text-[#616773]">{log.ipMasked}</td>
                  <td className="px-5 py-2.5 text-right text-xs text-[#616773] tabular-nums">
                    {formatTimeShort(log.timestamp)}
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
