import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from 'lucide-react';
import { Product, ProductBadge, UpsellOfferType } from '../../types/store';
import { useStore } from '../../context/StoreContext';
import { ASSETS } from '../../data/seedData';
import { formatBDT, slugify } from '../../utils/format';
import { NeoImage } from '../ui/NeoImage';

const EMPTY_PRODUCT = (nextOrder: number, defaultCatId: string): Product => ({
  id: `prod-${Date.now()}`,
  sku: `NT-NEW-${Math.floor(100 + Math.random() * 899)}`,
  name: '',
  categoryId: defaultCatId,
  shortDescription: '',
  description: '',
  price: 2500,
  compareAtPrice: 2950,
  stock: 20,
  manualOrder: nextOrder,
  badge: 'New',
  isFeatured: true,
  isNewArrival: true,
  isBestSeller: false,
  images: [ASSETS.buds],
  videoUrl: '',
  colorVariants: [{ id: `v-${Date.now()}`, name: 'Graphite', hex: '#17191D', image: ASSETS.buds }],
  sizes: ['Standard'],
  specs: [{ label: 'Material', value: 'Anodized Alloy / ABS' }],
  upsellProductId: 'none',
  upsellOfferType: 'none',
  upsellDiscountPercent: 10,
  suggestedProductIds: [],
  seo: { title: '', description: '', slug: '', shareImage: ASSETS.buds },
});

const ASSET_PRESETS = [
  { label: 'Hero Hardware', url: ASSETS.hero },
  { label: 'ANC Earbuds', url: ASSETS.buds },
  { label: 'Smartwatch', url: ASSETS.watch },
  { label: 'Desk Lamp', url: ASSETS.lamp },
  { label: 'Sling Bag', url: ASSETS.pack },
  { label: 'ModuBot STEM', url: ASSETS.mech },
];

export const ProductsTab: React.FC = () => {
  const { products, categories, saveProduct, deleteProduct, can } = useStore();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#2864F0');
  const [newSize, setNewSize] = useState('');
  const [newSpecLabel, setNewSpecLabel] = useState('');
  const [newSpecValue, setNewSpecValue] = useState('');

  const sorted = useMemo(
    () =>
      [...products]
        .filter((p) => {
          const q = search.trim().toLowerCase();
          if (!q) return true;
          return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
        })
        .sort((a, b) => a.manualOrder - b.manualOrder),
    [products, search]
  );

  const canCreate = can('products', 'create');
  const canEdit = can('products', 'edit');
  const canDelete = can('products', 'delete');

  const moveOrder = (product: Product, dir: -1 | 1) => {
    if (!canEdit) return;
    const allSorted = [...products].sort((a, b) => a.manualOrder - b.manualOrder);
    const idx = allSorted.findIndex((p) => p.id === product.id);
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= allSorted.length) return;
    const other = allSorted[swapIdx];
    saveProduct({ ...product, manualOrder: other.manualOrder });
    saveProduct({ ...other, manualOrder: product.manualOrder });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    const finalized: Product = {
      ...editing,
      seo: {
        ...editing.seo,
        slug: editing.seo.slug || slugify(editing.name),
        title: editing.seo.title || `${editing.name} | NEO TRENDZ`,
        description: editing.seo.description || editing.shortDescription,
        shareImage: editing.seo.shareImage || editing.images[0] || ASSETS.hero,
      },
    };
    saveProduct(finalized);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#17191D]">
            Product Management
          </h1>
          <p className="text-sm text-[#616773] mt-1">
            Add, reorder, configure variants, upsells, suggested items, and SEO metadata. Changes update the storefront immediately.
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => setEditing(EMPTY_PRODUCT(products.length + 1, categories[0]?.id || 'cat-tech'))}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2864F0] text-white text-xs font-semibold hover:bg-[#1D50CB] cursor-pointer self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-[#E5E8EC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or SKU..."
          className="px-3.5 py-2 rounded-lg border border-[#D8DDE3] text-sm w-full sm:w-72 focus:border-[#2864F0] focus:outline-none"
        />
        <span className="text-xs text-[#616773] tabular-nums">{sorted.length} products · Manual ordering active</span>
      </div>

      <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F4F5F6] text-[#616773] text-xs font-medium text-left">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="px-4 py-3 text-right">Stock</th>
                <th className="px-4 py-3">Upsell</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F4]">
              {sorted.map((p, idx) => {
                const cat = categories.find((c) => c.id === p.categoryId);
                return (
                  <tr key={p.id} className="hover:bg-[#F9FAFB]">
                    <td className="px-4 py-3">
                      <div className="inline-flex items-center gap-1">
                        <span className="font-mono text-xs text-[#616773] w-5 tabular-nums">{p.manualOrder}</span>
                        {canEdit && (
                          <div className="flex flex-col">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveOrder(p, -1)}
                              className="p-0.5 text-[#616773] hover:text-[#17191D] disabled:opacity-30 cursor-pointer"
                              aria-label="Move up"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === sorted.length - 1}
                              onClick={() => moveOrder(p, 1)}
                              className="p-0.5 text-[#616773] hover:text-[#17191D] disabled:opacity-30 cursor-pointer"
                              aria-label="Move down"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-lg overflow-hidden bg-[#F4F5F6] shrink-0">
                          <NeoImage src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#17191D] truncate">{p.name}</p>
                          <p className="text-xs font-mono text-[#616773]">{p.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#616773]">{cat?.name || '—'}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-[#17191D]">{formatBDT(p.price)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-[#616773]">{p.stock}</td>
                    <td className="px-4 py-3 text-xs text-[#616773]">
                      {p.upsellOfferType === 'none' ? 'None' : p.upsellOfferType.replace('_', ' ')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => setEditing(JSON.parse(JSON.stringify(p)))}
                            className="p-1.5 rounded-lg border border-[#D8DDE3] text-[#17191D] hover:bg-[#F4F5F6] cursor-pointer"
                            aria-label={`Edit ${p.name}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => deleteProduct(p.id)}
                            className="p-1.5 rounded-lg border border-[#D8DDE3] text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                            aria-label={`Delete ${p.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Editor Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-[#17191D]/60 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-xl border border-[#E5E8EC] w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden my-auto"
          >
            <div className="px-6 py-4 border-b border-[#E5E8EC] flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-[#17191D]">
                {products.some((p) => p.id === editing.id) ? `Edit: ${editing.name}` : 'New Product'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="p-1.5 rounded-lg hover:bg-[#F4F5F6] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Basic */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-semibold">Product Name *</label>
                  <input
                    required
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">SKU</label>
                  <input
                    value={editing.sku}
                    onChange={(e) => setEditing({ ...editing, sku: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Category</label>
                  <select
                    value={editing.categoryId}
                    onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] bg-white text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Price (BDT)</label>
                  <input
                    type="number"
                    min={0}
                    value={editing.price}
                    onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-sm tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Compare At (BDT)</label>
                  <input
                    type="number"
                    min={0}
                    value={editing.compareAtPrice || 0}
                    onChange={(e) => setEditing({ ...editing, compareAtPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-sm tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Stock</label>
                  <input
                    type="number"
                    min={0}
                    value={editing.stock}
                    onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-sm tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Manual Display Order</label>
                  <input
                    type="number"
                    min={1}
                    value={editing.manualOrder}
                    onChange={(e) => setEditing({ ...editing, manualOrder: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-sm tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Label</label>
                  <select
                    value={editing.badge || ''}
                    onChange={(e) => setEditing({ ...editing, badge: e.target.value as ProductBadge })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] bg-white text-sm"
                  >
                    <option value="">None</option>
                    <option value="New">New</option>
                    <option value="Best Seller">Best Seller</option>
                    <option value="Featured">Featured</option>
                    <option value="Limited">Limited</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Short Description</label>
                  <input
                    value={editing.shortDescription}
                    onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Full Description</label>
                  <textarea
                    rows={3}
                    value={editing.description}
                    onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Demo Video URL (Optional)</label>
                  <input
                    value={editing.videoUrl || ''}
                    onChange={(e) => setEditing({ ...editing, videoUrl: e.target.value })}
                    placeholder="https://www.youtube.com/embed/..."
                    className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-sm"
                  />
                </div>
              </div>

              {/* Images */}
              <div className="space-y-2 pt-3 border-t border-[#F0F2F4]">
                <label className="text-xs font-semibold">Product Gallery Images</label>
                <div className="flex flex-wrap gap-2">
                  {editing.images.map((img, i) => (
                    <div key={`${img}-${i}`} className="relative w-16 h-16 rounded-lg overflow-hidden border border-[#E5E8EC]">
                      <NeoImage src={img} alt="Gallery" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setEditing({ ...editing, images: editing.images.filter((_, idx) => idx !== i) })}
                        className="absolute top-0.5 right-0.5 bg-black/70 text-white rounded p-0.5 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {ASSET_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setEditing({ ...editing, images: [...editing.images, preset.url] })}
                      className="px-2.5 py-1 rounded border border-[#D8DDE3] text-[11px] hover:bg-[#F4F5F6] cursor-pointer"
                    >
                      + {preset.label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Paste image URL..."
                    className="flex-1 px-3 py-1.5 rounded-lg border border-[#D8DDE3] text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newImageUrl.trim()) return;
                      setEditing({ ...editing, images: [...editing.images, newImageUrl.trim()] });
                      setNewImageUrl('');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#17191D] text-white text-xs cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Variants */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 border-t border-[#F0F2F4]">
                <div className="space-y-2">
                  <label className="text-xs font-semibold">Color Variants</label>
                  <div className="space-y-1.5">
                    {editing.colorVariants.map((v) => (
                      <div key={v.id} className="flex items-center justify-between text-xs border border-[#E5E8EC] rounded px-2.5 py-1.5">
                        <span className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full border border-black/15" style={{ backgroundColor: v.hex }} />
                          <span>{v.name}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setEditing({ ...editing, colorVariants: editing.colorVariants.filter((c) => c.id !== v.id) })}
                          className="text-[#DC2626] cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input value={newColorName} onChange={(e) => setNewColorName(e.target.value)} placeholder="Color name" className="flex-1 px-2.5 py-1.5 rounded border border-[#D8DDE3] text-xs" />
                    <input type="color" value={newColorHex} onChange={(e) => setNewColorHex(e.target.value)} className="w-9 h-8 rounded border border-[#D8DDE3]" />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newColorName.trim()) return;
                        setEditing({
                          ...editing,
                          colorVariants: [
                            ...editing.colorVariants,
                            { id: `v-${Date.now()}`, name: newColorName.trim(), hex: newColorHex, image: editing.images[0] || ASSETS.hero },
                          ],
                        });
                        setNewColorName('');
                      }}
                      className="px-3 py-1.5 rounded bg-[#17191D] text-white text-xs cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold">Sizes / Editions</label>
                  <div className="flex flex-wrap gap-2">
                    {editing.sizes.map((sz) => (
                      <span key={sz} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#F4F5F6] text-xs">
                        {sz}
                        <button
                          type="button"
                          onClick={() => setEditing({ ...editing, sizes: editing.sizes.filter((s) => s !== sz) })}
                          className="text-[#616773] hover:text-[#DC2626] cursor-pointer"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input value={newSize} onChange={(e) => setNewSize(e.target.value)} placeholder="e.g. 46mm or 112 Pieces" className="flex-1 px-2.5 py-1.5 rounded border border-[#D8DDE3] text-xs" />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newSize.trim()) return;
                        setEditing({ ...editing, sizes: [...editing.sizes, newSize.trim()] });
                        setNewSize('');
                      }}
                      className="px-3 py-1.5 rounded bg-[#17191D] text-white text-xs cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {/* Specifications */}
              <div className="space-y-2 pt-3 border-t border-[#F0F2F4]">
                <label className="text-xs font-semibold">Specifications</label>
                {editing.specs.map((spec, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs border-b border-[#F0F2F4] py-1.5">
                    <span><strong>{spec.label}:</strong> {spec.value}</span>
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, specs: editing.specs.filter((_, i) => i !== idx) })}
                      className="text-[#DC2626] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input value={newSpecLabel} onChange={(e) => setNewSpecLabel(e.target.value)} placeholder="Spec label" className="px-2.5 py-1.5 rounded border border-[#D8DDE3] text-xs" />
                  <input value={newSpecValue} onChange={(e) => setNewSpecValue(e.target.value)} placeholder="Value" className="px-2.5 py-1.5 rounded border border-[#D8DDE3] text-xs" />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newSpecLabel.trim() || !newSpecValue.trim()) return;
                      setEditing({ ...editing, specs: [...editing.specs, { label: newSpecLabel.trim(), value: newSpecValue.trim() }] });
                      setNewSpecLabel('');
                      setNewSpecValue('');
                    }}
                    className="px-3 py-1.5 rounded bg-[#17191D] text-white text-xs cursor-pointer"
                  >
                    Add Spec
                  </button>
                </div>
              </div>

              {/* Upsell & Suggested Products */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 border-t border-[#F0F2F4]">
                <div className="space-y-3">
                  <p className="text-xs font-semibold">Upsell Offer Configuration</p>
                  <select
                    value={editing.upsellProductId}
                    onChange={(e) => setEditing({ ...editing, upsellProductId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] bg-white text-xs"
                  >
                    <option value="none">No Upsell Product</option>
                    {products.filter((p) => p.id !== editing.id).map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                  <select
                    value={editing.upsellOfferType}
                    onChange={(e) => setEditing({ ...editing, upsellOfferType: e.target.value as UpsellOfferType })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] bg-white text-xs"
                  >
                    <option value="none">No Offer</option>
                    <option value="free_delivery">Free Delivery</option>
                    <option value="percent_discount">Percentage Discount</option>
                    <option value="buy2_get1">Buy 2 Get 1 Free</option>
                  </select>
                  {editing.upsellOfferType === 'percent_discount' && (
                    <input
                      type="number"
                      min={1}
                      max={80}
                      value={editing.upsellDiscountPercent}
                      onChange={(e) => setEditing({ ...editing, upsellDiscountPercent: Number(e.target.value) })}
                      placeholder="Discount %"
                      className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs tabular-nums"
                    />
                  )}
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold">Suggested Products (or None)</p>
                  <div className="max-h-32 overflow-y-auto space-y-1.5 border border-[#E5E8EC] rounded-lg p-3">
                    {products.filter((p) => p.id !== editing.id).map((p) => {
                      const checked = editing.suggestedProductIds.includes(p.id);
                      return (
                        <label key={p.id} className="flex items-center gap-2 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setEditing({
                                ...editing,
                                suggestedProductIds: e.target.checked
                                  ? [...editing.suggestedProductIds, p.id]
                                  : editing.suggestedProductIds.filter((id) => id !== p.id),
                              })
                            }
                          />
                          <span>{p.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* SEO */}
              <div className="space-y-3 pt-3 border-t border-[#F0F2F4]">
                <p className="text-xs font-semibold">SEO & Social Sharing Metadata</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    value={editing.seo.title}
                    onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo, title: e.target.value } })}
                    placeholder="SEO Title"
                    className="px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs"
                  />
                  <input
                    value={editing.seo.slug}
                    onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo, slug: e.target.value } })}
                    placeholder="url-slug"
                    className="px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs font-mono"
                  />
                  <textarea
                    rows={2}
                    value={editing.seo.description}
                    onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo, description: e.target.value } })}
                    placeholder="Meta description"
                    className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#E5E8EC] bg-[#F4F5F6] flex justify-end gap-3">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg border border-[#D8DDE3] bg-white text-xs font-semibold cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-lg bg-[#2864F0] text-white text-xs font-semibold hover:bg-[#1D50CB] cursor-pointer">
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
