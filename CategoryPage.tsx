import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ProductCard } from './ProductCard';

interface CategoryPageProps {
  categorySlug?: string;
}

type SortMode = 'manual' | 'price_asc' | 'price_desc' | 'name_asc';

export const CategoryPage: React.FC<CategoryPageProps> = ({ categorySlug }) => {
  const { products, categories, navigate } = useStore();
  const [search, setSearch] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(15000);
  const [sortBy, setSortBy] = useState<SortMode>('manual');

  const visibleCats = useMemo(
    () => [...categories].filter((c) => c.visible).sort((a, b) => a.displayOrder - b.displayOrder),
    [categories]
  );

  const activeCategory = categorySlug
    ? visibleCats.find((c) => c.slug === categorySlug)
    : undefined;

  const highestPrice = useMemo(
    () => Math.max(12000, ...products.map((p) => p.price)),
    [products]
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    let list = products.filter((p) => {
      if (activeCategory && p.categoryId !== activeCategory.id) return false;
      if (p.price > maxPrice) return false;
      if (!query) return true;
      return (
        p.name.toLowerCase().includes(query) ||
        p.shortDescription.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query)
      );
    });

    list = [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'name_asc') return a.name.localeCompare(b.name);
      return a.manualOrder - b.manualOrder;
    });

    return list;
  }, [products, activeCategory, maxPrice, search, sortBy]);

  return (
    <div className="bg-[#F4F5F6] min-h-[70vh]">
      <section className="bg-white border-b border-[#E5E8EC]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 space-y-3">
          <p className="text-xs font-medium text-[#616773]">
            Shop · {activeCategory ? activeCategory.name : 'All Products'}
          </p>
          <h1 className="font-display font-bold text-4xl tracking-tight text-[#17191D]">
            {activeCategory ? activeCategory.name : 'Shop All'}
          </h1>
          <p className="text-sm text-[#616773] max-w-2xl leading-relaxed">
            {activeCategory
              ? activeCategory.description
              : 'Browse the full NEO TRENDZ catalog in curated manual order. Filter by category, search terms, or budget.'}
          </p>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Filter Bar */}
        <div className="bg-white rounded-xl border border-[#E5E8EC] p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Category Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => navigate({ page: 'shop' })}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  !categorySlug
                    ? 'bg-[#17191D] text-white'
                    : 'bg-[#F4F5F6] text-[#4A505A] hover:text-[#17191D]'
                }`}
              >
                All Categories
              </button>
              {visibleCats.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigate({ page: 'shop', categorySlug: cat.slug })}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    categorySlug === cat.slug
                      ? 'bg-[#17191D] text-white'
                      : 'bg-[#F4F5F6] text-[#4A505A] hover:text-[#17191D]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Search & Sort */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#88909C] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products or SKU..."
                  className="w-full sm:w-56 pl-9 pr-3 py-2 rounded-lg border border-[#D8DDE3] text-xs focus:border-[#2864F0] focus:outline-none"
                />
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                aria-label="Sort products"
                className="px-3 py-2 rounded-lg border border-[#D8DDE3] bg-white text-xs font-medium text-[#17191D] focus:border-[#2864F0] focus:outline-none"
              >
                <option value="manual">Sort: Manual Display Order</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Name: A to Z</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-[#F0F2F4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#616773]" />
              <label htmlFor="price-range" className="text-xs font-medium text-[#4A505A] whitespace-nowrap">
                Max Price: <span className="font-semibold text-[#17191D] tabular-nums">৳{maxPrice.toLocaleString()}</span>
              </label>
              <input
                id="price-range"
                type="range"
                min={1500}
                max={highestPrice}
                step={250}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-40 sm:w-56 accent-[#2864F0]"
              />
            </div>
            <p className="text-xs text-[#616773] tabular-nums">
              Showing {filtered.length} product{filtered.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#E5E8EC] p-14 text-center space-y-3">
            <p className="font-display font-semibold text-lg text-[#17191D]">No products match your filters</p>
            <p className="text-sm text-[#616773]">Try widening the price range or clearing your search query.</p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setMaxPrice(highestPrice);
                setSortBy('manual');
              }}
              className="px-4 py-2 rounded-lg bg-[#17191D] text-white text-xs font-semibold hover:bg-[#2864F0] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
