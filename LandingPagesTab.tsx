import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Code2, Eye, Layers, Plus, Trash2 } from 'lucide-react';
import { LandingPage, LandingSection, LandingSectionType } from '../../types/store';
import { useStore } from '../../context/StoreContext';
import { ASSETS } from '../../data/seedData';
import { sanitizeLandingHtml } from '../../utils/safeHtml';
import { slugify } from '../../utils/format';

export const LandingPagesTab: React.FC = () => {
  const { landingPages, products, saveLandingPage, deleteLandingPage, navigate, can } = useStore();
  const [selectedId, setSelectedId] = useState<string>(landingPages[0]?.id || '');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('');

  const canCreate = can('landing_pages', 'create');
  const canEdit = can('landing_pages', 'edit');
  const canDelete = can('landing_pages', 'delete');

  const activePage = landingPages.find((p) => p.id === selectedId) || landingPages[0];
  const activeSection = activePage?.sections.find((s) => s.id === selectedSectionId) || activePage?.sections[0];

  const htmlCheck = useMemo(() => sanitizeLandingHtml(activePage?.rawHtml || ''), [activePage?.rawHtml]);

  const handleCreateNew = () => {
    const id = `lp-${Date.now()}`;
    const created: LandingPage = {
      id,
      title: 'New Campaign Landing Page',
      slug: `campaign-${Math.floor(100 + Math.random() * 899)}`,
      status: 'Draft',
      mode: 'visual',
      featuredProductId: products[0]?.id || '',
      updatedAt: new Date().toISOString().slice(0, 10),
      seoTitle: 'New Campaign | NEO TRENDZ',
      seoDescription: 'Custom campaign page linked to the global NEO TRENDZ Cash on Delivery checkout.',
      sections: [
        {
          id: `sec-${Date.now()}`,
          type: 'hero',
          heading: 'Launch headline goes here',
          subheading: 'Featured Campaign',
          body: 'Explain the product outcome clearly. Every CTA scrolls straight to the shared Cash on Delivery checkout.',
          ctaText: 'Order Now — Cash on Delivery',
          image: ASSETS.hero,
          background: 'dark',
        },
      ],
      rawHtml: `<section>\n  <h1>Imported Campaign Title</h1>\n  <p>Paste safe HTML markup here. Any script tags or inline event handlers are stripped automatically.</p>\n</section>`,
    };
    saveLandingPage(created);
    setSelectedId(id);
    setSelectedSectionId(created.sections[0].id);
  };

  const updatePage = (patch: Partial<LandingPage>) => {
    if (!activePage || !canEdit) return;
    saveLandingPage({ ...activePage, ...patch, updatedAt: new Date().toISOString().slice(0, 10) });
  };

  const updateSection = (secId: string, patch: Partial<LandingSection>) => {
    if (!activePage || !canEdit) return;
    updatePage({
      sections: activePage.sections.map((s) => (s.id === secId ? { ...s, ...patch } : s)),
    });
  };

  const addSection = (type: LandingSectionType) => {
    if (!activePage || !canEdit) return;
    const sec: LandingSection = {
      id: `sec-${Date.now()}`,
      type,
      heading:
        type === 'features'
          ? 'Why buyers choose this release'
          : type === 'faq'
          ? 'Frequently asked questions'
          : 'Editorial spotlight',
      subheading: type.toUpperCase(),
      body: 'Edit this block text in the right-hand inspector panel.',
      background: type === 'testimonial' ? 'cloud' : 'light',
      items:
        type === 'features' || type === 'faq'
          ? [
              { title: 'Point One', text: 'Describe the key benefit or answer concisely.' },
              { title: 'Point Two', text: 'Add clear local warranty or delivery context.' },
            ]
          : undefined,
    };
    updatePage({ sections: [...activePage.sections, sec] });
    setSelectedSectionId(sec.id);
  };

  const moveSection = (secId: string, dir: -1 | 1) => {
    if (!activePage || !canEdit) return;
    const idx = activePage.sections.findIndex((s) => s.id === secId);
    const target = idx + dir;
    if (target < 0 || target >= activePage.sections.length) return;
    const next = [...activePage.sections];
    const [removed] = next.splice(idx, 1);
    next.splice(target, 0, removed);
    updatePage({ sections: next });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#17191D]">
            Landing Page Studio
          </h1>
          <p className="text-sm text-[#616773] mt-1">
            Build independent campaign pages with visual blocks or safe HTML import. Every page connects automatically to the shared global checkout.
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={handleCreateNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2864F0] text-white text-xs font-semibold hover:bg-[#1D50CB] cursor-pointer self-start"
          >
            <Plus className="w-4 h-4" />
            <span>New Landing Page</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Pages List */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-[#E5E8EC] p-3 space-y-1.5">
          {landingPages.map((lp) => (
            <button
              key={lp.id}
              type="button"
              onClick={() => {
                setSelectedId(lp.id);
                setSelectedSectionId(lp.sections[0]?.id || '');
              }}
              className={`w-full text-left p-3 rounded-lg transition-colors cursor-pointer ${
                activePage?.id === lp.id ? 'bg-[#17191D] text-white' : 'hover:bg-[#F4F5F6] text-[#17191D]'
              }`}
            >
              <p className="text-xs font-semibold truncate">{lp.title}</p>
              <p className={`text-[11px] font-mono mt-0.5 ${activePage?.id === lp.id ? 'text-[#AEB5BF]' : 'text-[#616773]'}`}>
                /{lp.slug} · {lp.status}
              </p>
            </button>
          ))}
        </div>

        {/* Active Editor */}
        {activePage ? (
          <div className="lg:col-span-9 space-y-5">
            {/* Page Meta Toolbar */}
            <div className="bg-white rounded-xl border border-[#E5E8EC] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1 p-1 bg-[#F4F5F6] rounded-lg border border-[#E5E8EC]">
                  <button
                    type="button"
                    onClick={() => updatePage({ mode: 'visual' })}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                      activePage.mode === 'visual' ? 'bg-[#17191D] text-white' : 'text-[#4A505A]'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Visual Builder</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updatePage({ mode: 'html' })}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                      activePage.mode === 'html' ? 'bg-[#17191D] text-white' : 'text-[#4A505A]'
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>HTML Import</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'landing', slug: activePage.slug, preview: true })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D8DDE3] text-xs font-semibold text-[#17191D] hover:bg-[#F4F5F6] cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() =>
                        updatePage({ status: activePage.status === 'Published' ? 'Draft' : 'Published' })
                      }
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                        activePage.status === 'Published'
                          ? 'bg-[#16A34A] text-white'
                          : 'bg-[#17191D] text-white'
                      }`}
                    >
                      {activePage.status === 'Published' ? 'Published (Unpublish)' : 'Publish Page'}
                    </button>
                  )}
                  {canDelete && landingPages.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        deleteLandingPage(activePage.id);
                        setSelectedId(landingPages.find((p) => p.id !== activePage.id)?.id || '');
                      }}
                      className="p-2 rounded-lg border border-[#D8DDE3] text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                      aria-label="Delete page"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#F0F2F4]">
                <input
                  value={activePage.title}
                  onChange={(e) => updatePage({ title: e.target.value })}
                  placeholder="Page title"
                  className="px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs font-medium"
                />
                <input
                  value={activePage.slug}
                  onChange={(e) => updatePage({ slug: slugify(e.target.value) })}
                  placeholder="url-slug"
                  className="px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs font-mono"
                />
                <select
                  value={activePage.featuredProductId}
                  onChange={(e) => updatePage({ featuredProductId: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-[#D8DDE3] bg-white text-xs"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>Checkout: {p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {activePage.mode === 'visual' ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                {/* Section Stack */}
                <div className="md:col-span-5 bg-white rounded-xl border border-[#E5E8EC] p-4 space-y-3">
                  <p className="text-xs font-semibold text-[#17191D]">Page Sections</p>
                  <div className="space-y-2">
                    {activePage.sections.map((sec, i) => (
                      <div
                        key={sec.id}
                        onClick={() => setSelectedSectionId(sec.id)}
                        className={`p-3 rounded-lg border cursor-pointer flex items-center justify-between gap-2 ${
                          activeSection?.id === sec.id
                            ? 'border-[#2864F0] bg-[#2864F0]/5'
                            : 'border-[#E5E8EC] hover:border-[#AEB5BF]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-mono text-[#616773] uppercase">{sec.type}</p>
                          <p className="text-xs font-semibold text-[#17191D] truncate">{sec.heading}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button type="button" disabled={i === 0} onClick={(e) => { e.stopPropagation(); moveSection(sec.id, -1); }} className="p-1 text-[#616773] disabled:opacity-30 cursor-pointer"><ArrowUp className="w-3 h-3" /></button>
                          <button type="button" disabled={i === activePage.sections.length - 1} onClick={(e) => { e.stopPropagation(); moveSection(sec.id, 1); }} className="p-1 text-[#616773] disabled:opacity-30 cursor-pointer"><ArrowDown className="w-3 h-3" /></button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              updatePage({ sections: activePage.sections.filter((s) => s.id !== sec.id) });
                            }}
                            className="p-1 text-[#DC2626] cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="pt-3 border-t border-[#F0F2F4] flex flex-wrap gap-1.5">
                    {(['hero', 'features', 'testimonial', 'faq'] as LandingSectionType[]).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => addSection(type)}
                        className="px-2.5 py-1.5 rounded bg-[#F4F5F6] text-[11px] font-semibold text-[#17191D] hover:bg-[#17191D] hover:text-white cursor-pointer"
                      >
                        + {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Properties Inspector */}
                <div className="md:col-span-7 bg-white rounded-xl border border-[#E5E8EC] p-5 space-y-4">
                  <p className="text-xs font-semibold text-[#17191D]">
                    Section Properties {activeSection ? `(${activeSection.type})` : ''}
                  </p>
                  {activeSection ? (
                    <div className="space-y-3">
                      <input
                        value={activeSection.subheading}
                        onChange={(e) => updateSection(activeSection.id, { subheading: e.target.value })}
                        placeholder="Subheading / eyebrow"
                        className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs"
                      />
                      <input
                        value={activeSection.heading}
                        onChange={(e) => updateSection(activeSection.id, { heading: e.target.value })}
                        placeholder="Heading"
                        className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-sm font-medium"
                      />
                      <textarea
                        rows={3}
                        value={activeSection.body}
                        onChange={(e) => updateSection(activeSection.id, { body: e.target.value })}
                        placeholder="Body copy"
                        className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <select
                          value={activeSection.background}
                          onChange={(e) =>
                            updateSection(activeSection.id, {
                              background: e.target.value as LandingSection['background'],
                            })
                          }
                          className="px-3 py-2 rounded-lg border border-[#D8DDE3] bg-white text-xs"
                        >
                          <option value="light">Surface: Pure White</option>
                          <option value="cloud">Surface: Cloud White</option>
                          <option value="dark">Surface: Dark Graphite</option>
                        </select>
                        <input
                          value={activeSection.ctaText || ''}
                          onChange={(e) => updateSection(activeSection.id, { ctaText: e.target.value })}
                          placeholder="CTA Button Text"
                          className="px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs"
                        />
                      </div>
                      <input
                        value={activeSection.image || ''}
                        onChange={(e) => updateSection(activeSection.id, { image: e.target.value })}
                        placeholder="Image URL (optional)"
                        className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs"
                      />
                    </div>
                  ) : (
                    <p className="text-xs text-[#616773]">Select or add a section to edit its properties.</p>
                  )}
                </div>
              </div>
            ) : (
              /* Safe HTML Import Editor */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-[#17191D] rounded-xl border border-[#30343B] p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#AEB5BF]">
                    <span className="font-semibold text-white">HTML Import Editor</span>
                    <span>Scripts automatically stripped</span>
                  </div>
                  <textarea
                    rows={14}
                    value={activePage.rawHtml}
                    onChange={(e) => updatePage({ rawHtml: e.target.value })}
                    className="w-full rounded-lg bg-[#0F1114] text-[#F4F5F6] font-mono text-xs p-3 border border-[#30343B] focus:border-[#2864F0] focus:outline-none"
                  />
                </div>
                <div className="bg-white rounded-xl border border-[#E5E8EC] p-5 space-y-3 overflow-y-auto max-h-[420px]">
                  <div className="flex items-center justify-between text-xs text-[#616773] pb-2 border-b border-[#F0F2F4]">
                    <span className="font-semibold text-[#17191D]">Safe Live Preview</span>
                    <span>
                      Blocked: {htmlCheck.removedScripts} tag(s), {htmlCheck.removedHandlers} handler(s)
                    </span>
                  </div>
                  <div
                    className="neo-html-preview text-sm"
                    dangerouslySetInnerHTML={{ __html: htmlCheck.html }}
                  />
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};
