import React, { useState } from 'react';
import { Eye, EyeOff, Pencil, Plus, Trash2, X } from 'lucide-react';
import { Category } from '../../types/store';
import { useStore } from '../../context/StoreContext';
import { ASSETS } from '../../data/seedData';
import { slugify } from '../../utils/format';
import { NeoImage } from '../ui/NeoImage';

export const CategoriesTab: React.FC = () => {
  const { categories, products, saveCategory, deleteCategory, can } = useStore();
  const [editing, setEditing] = useState<Category | null>(null);

  const canCreate = can('categories', 'create');
  const canEdit = can('categories', 'edit');
  const canDelete = can('categories', 'delete');

  const sorted = [...categories].sort((a, b) => a.displayOrder - b.displayOrder);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    saveCategory({
      ...editing,
      slug: editing.slug || slugify(editing.name),
    });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#17191D]">
            Category Management
          </h1>
          <p className="text-sm text-[#616773] mt-1">
            Control storefront navigation categories, display ordering, imagery, and visibility.
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() =>
              setEditing({
                id: `cat-${Date.now()}`,
                slug: '',
                name: '',
                description: '',
                image: ASSETS.hero,
                displayOrder: categories.length + 1,
                visible: true,
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2864F0] text-white text-xs font-semibold hover:bg-[#1D50CB] cursor-pointer self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Add Category</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sorted.map((cat) => {
          const itemCount = products.filter((p) => p.categoryId === cat.id).length;
          return (
            <div key={cat.id} className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#F4F5F6] overflow-hidden">
                <NeoImage src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-5 space-y-3 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display font-semibold text-base text-[#17191D]">{cat.name}</h3>
                    <p className="text-xs text-[#616773] font-mono">
                      /{cat.slug} · Order #{cat.displayOrder} · {itemCount} product(s)
                    </p>
                  </div>
                  <span className={`text-xs font-semibold ${cat.visible ? 'text-[#15803D]' : 'text-[#616773]'}`}>
                    {cat.visible ? 'Visible' : 'Hidden'}
                  </span>
                </div>
                <p className="text-xs text-[#616773] leading-relaxed flex-1">{cat.description}</p>
                <div className="pt-3 border-t border-[#F0F2F4] flex items-center justify-between gap-2">
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => saveCategory({ ...cat, visible: !cat.visible })}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A505A] hover:text-[#17191D] cursor-pointer"
                    >
                      {cat.visible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{cat.visible ? 'Hide' : 'Show'}</span>
                    </button>
                  )}
                  <div className="flex items-center gap-2 ml-auto">
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => setEditing({ ...cat })}
                        className="p-1.5 rounded-lg border border-[#D8DDE3] hover:bg-[#F4F5F6] cursor-pointer"
                        aria-label={`Edit ${cat.name}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => deleteCategory(cat.id)}
                        className="p-1.5 rounded-lg border border-[#D8DDE3] text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                        aria-label={`Delete ${cat.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-[#17191D]/60 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-xl border border-[#E5E8EC] w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E5E8EC] flex items-center justify-between">
              <h2 className="font-display font-bold text-lg">Category Details</h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold">Category Name *</label>
                <input required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Slug</label>
                  <input value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} placeholder="auto-generated" className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-sm font-mono" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Display Order</label>
                  <input type="number" min={1} value={editing.displayOrder} onChange={(e) => setEditing({ ...editing, displayOrder: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-sm tabular-nums" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Description</label>
                <textarea rows={2} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-sm" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Image URL</label>
                <input value={editing.image} onChange={(e) => setEditing({ ...editing, image: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-[#D8DDE3] text-xs" />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input type="checkbox" checked={editing.visible} onChange={(e) => setEditing({ ...editing, visible: e.target.checked })} />
                <span>Visible on storefront</span>
              </label>
            </div>
            <div className="px-6 py-4 bg-[#F4F5F6] border-t border-[#E5E8EC] flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg border border-[#D8DDE3] bg-white text-xs font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#2864F0] text-white text-xs font-semibold cursor-pointer">Save Category</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
