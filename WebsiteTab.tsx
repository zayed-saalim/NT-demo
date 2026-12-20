import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const WebsiteTab: React.FC = () => {
  const { siteSettings, updateSiteSettings, can } = useStore();
  const [draft, setDraft] = useState(siteSettings);
  const canEdit = can('website', 'edit');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteSettings(draft);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#17191D]">
            Website & Footer Management
          </h1>
          <p className="text-sm text-[#616773] mt-1">
            Edit homepage banners, brand story, contact info, social links, and policy page text. Changes reflect live on the storefront.
          </p>
        </div>
        {canEdit && (
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2864F0] text-white text-xs font-semibold hover:bg-[#1D50CB] cursor-pointer self-start"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Changes</span>
          </button>
        )}
      </div>

      {/* Homepage & Hero */}
      <div className="bg-white rounded-xl border border-[#E5E8EC] p-6 space-y-4">
        <h2 className="font-display font-semibold text-base text-[#17191D]">Announcement Bar & Hero Banner</h2>
        <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            disabled={!canEdit}
            checked={draft.announcementVisible}
            onChange={(e) => setDraft({ ...draft, announcementVisible: e.target.checked })}
            className="accent-[#2864F0]"
          />
          <span>Show top announcement bar</span>
        </label>
        <input
          disabled={!canEdit}
          value={draft.announcementText}
          onChange={(e) => setDraft({ ...draft, announcementText: e.target.value })}
          placeholder="Announcement text"
          className="w-full px-3.5 py-2 rounded-lg border border-[#D8DDE3] text-sm"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            disabled={!canEdit}
            value={draft.heroEyebrow}
            onChange={(e) => setDraft({ ...draft, heroEyebrow: e.target.value })}
            placeholder="Hero eyebrow"
            className="px-3.5 py-2 rounded-lg border border-[#D8DDE3] text-sm"
          />
          <input
            disabled={!canEdit}
            value={draft.heroPrimaryCta}
            onChange={(e) => setDraft({ ...draft, heroPrimaryCta: e.target.value })}
            placeholder="Primary CTA text"
            className="px-3.5 py-2 rounded-lg border border-[#D8DDE3] text-sm"
          />
          <input
            disabled={!canEdit}
            value={draft.heroTitle}
            onChange={(e) => setDraft({ ...draft, heroTitle: e.target.value })}
            placeholder="Hero headline"
            className="md:col-span-2 px-3.5 py-2 rounded-lg border border-[#D8DDE3] text-sm font-medium"
          />
          <textarea
            rows={2}
            disabled={!canEdit}
            value={draft.heroSubtitle}
            onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
            placeholder="Hero subtitle"
            className="md:col-span-2 px-3.5 py-2 rounded-lg border border-[#D8DDE3] text-sm"
          />
        </div>
      </div>

      {/* Brand Story & Contact */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#E5E8EC] p-6 space-y-4">
          <h2 className="font-display font-semibold text-base text-[#17191D]">Brand Content & Footer</h2>
          <input
            disabled={!canEdit}
            value={draft.brandStoryTitle}
            onChange={(e) => setDraft({ ...draft, brandStoryTitle: e.target.value })}
            className="w-full px-3.5 py-2 rounded-lg border border-[#D8DDE3] text-sm font-medium"
          />
          <textarea
            rows={3}
            disabled={!canEdit}
            value={draft.brandStoryBody}
            onChange={(e) => setDraft({ ...draft, brandStoryBody: e.target.value })}
            className="w-full px-3.5 py-2 rounded-lg border border-[#D8DDE3] text-xs"
          />
          <textarea
            rows={2}
            disabled={!canEdit}
            value={draft.footerTagline}
            onChange={(e) => setDraft({ ...draft, footerTagline: e.target.value })}
            placeholder="Footer tagline"
            className="w-full px-3.5 py-2 rounded-lg border border-[#D8DDE3] text-xs"
          />
        </div>

        <div className="bg-white rounded-xl border border-[#E5E8EC] p-6 space-y-3">
          <h2 className="font-display font-semibold text-base text-[#17191D]">Contact & Social Links</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input disabled={!canEdit} value={draft.contactPhone} onChange={(e) => setDraft({ ...draft, contactPhone: e.target.value })} placeholder="Phone" className="px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs" />
            <input disabled={!canEdit} value={draft.contactEmail} onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })} placeholder="Email" className="px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs" />
            <input disabled={!canEdit} value={draft.officeAddress} onChange={(e) => setDraft({ ...draft, officeAddress: e.target.value })} placeholder="Office address" className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs" />
            <input disabled={!canEdit} value={draft.socialLinks.facebook} onChange={(e) => setDraft({ ...draft, socialLinks: { ...draft.socialLinks, facebook: e.target.value } })} placeholder="Facebook URL" className="px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs" />
            <input disabled={!canEdit} value={draft.socialLinks.instagram} onChange={(e) => setDraft({ ...draft, socialLinks: { ...draft.socialLinks, instagram: e.target.value } })} placeholder="Instagram URL" className="px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs" />
            <input disabled={!canEdit} value={draft.socialLinks.youtube} onChange={(e) => setDraft({ ...draft, socialLinks: { ...draft.socialLinks, youtube: e.target.value } })} placeholder="YouTube URL" className="px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs" />
            <input disabled={!canEdit} value={draft.socialLinks.tiktok} onChange={(e) => setDraft({ ...draft, socialLinks: { ...draft.socialLinks, tiktok: e.target.value } })} placeholder="TikTok URL" className="px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs" />
            <input disabled={!canEdit} value={draft.socialLinks.whatsapp} onChange={(e) => setDraft({ ...draft, socialLinks: { ...draft.socialLinks, whatsapp: e.target.value } })} placeholder="WhatsApp URL" className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs" />
          </div>
        </div>
      </div>

      {/* Policies */}
      <div className="bg-white rounded-xl border border-[#E5E8EC] p-6 space-y-4">
        <h2 className="font-display font-semibold text-base text-[#17191D]">Policy Pages Content</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { key: 'privacy' as const, label: 'Privacy Policy' },
            { key: 'terms' as const, label: 'Terms & Conditions' },
            { key: 'dataProtection' as const, label: 'Customer Data Protection' },
            { key: 'refund' as const, label: 'Return & Refund Policy' },
          ].map((item) => (
            <div key={item.key} className="space-y-1">
              <label className="text-xs font-semibold text-[#17191D]">{item.label}</label>
              <textarea
                rows={4}
                disabled={!canEdit}
                value={draft.policies[item.key]}
                onChange={(e) =>
                  setDraft({ ...draft, policies: { ...draft.policies, [item.key]: e.target.value } })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs leading-relaxed"
              />
            </div>
          ))}
        </div>
      </div>
    </form>
  );
};
