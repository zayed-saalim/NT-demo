import React, { useMemo, useRef, useState } from 'react';
import { Menu, Search, ShoppingBag, Truck, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatBDT } from '../../utils/format';
import { NeoLogoMark } from '../ui/BrandIcons';
import { NeoImage } from '../ui/NeoImage';

export const StoreHeader: React.FC = () => {
  const { route, navigate, cart, setCartOpen, siteSettings, categories, products } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const blurTimer = useRef<number | null>(null);

  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const visibleCats = [...categories]
    .filter((c) => c.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [products, searchQuery]);

  const go = (target: Parameters<typeof navigate>[0]) => {
    navigate(target);
    setMobileOpen(false);
    setSearchFocused(false);
    setSearchQuery('');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchResults.length === 1) {
      go({ page: 'product', productId: searchResults[0].id });
    } else {
      go({ page: 'shop' });
    }
  };

  return (
    <div className="sticky top-0 z-40 no-print">
      {/* Slim Top Announcement Bar */}
      {siteSettings.announcementVisible && (
        <div className="bg-[#17191D] text-[#F4F5F6] text-[11px] sm:text-xs">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-8 flex items-center justify-between gap-4">
            <p className="truncate font-medium tracking-wide text-[#D4D9E0]">
              {siteSettings.announcementText}
            </p>
            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => go({ page: 'track_order' })}
                className="hidden sm:inline-flex items-center gap-1 whitespace-nowrap text-[#D4D9E0] hover:text-white transition-colors font-medium cursor-pointer"
              >
                <Truck className="w-3 h-3" />
                <span>Track Order</span>
              </button>
              <button
                type="button"
                onClick={() => go({ page: 'admin', tab: 'overview' })}
                className="whitespace-nowrap text-[#AEB5BF] hover:text-white underline underline-offset-4 transition-colors font-medium cursor-pointer"
              >
                Admin Portal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Gadget-Store Header with Prominent Search */}
      <header className="bg-white border-b border-[#E5E8EC]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Brand */}
          <button
            type="button"
            onClick={() => go({ page: 'home' })}
            className="flex items-center gap-2 text-[#17191D] font-display font-bold text-lg tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
          >
            <NeoLogoMark className="w-6 h-6 text-[#17191D]" />
            <span>NEO TRENDZ</span>
          </button>

          {/* Center Prominent Search Bar */}
          <div className="hidden md:block flex-1 max-w-xl relative">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-[#616773] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => {
                  if (blurTimer.current) window.clearTimeout(blurTimer.current);
                  setSearchFocused(true);
                }}
                onBlur={() => {
                  blurTimer.current = window.setTimeout(() => setSearchFocused(false), 180);
                }}
                placeholder="Search earbuds, smartwatches, lamps, STEM toys..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#F4F5F6] border border-[#E5E8EC] text-sm text-[#17191D] placeholder:text-[#7B8390] focus:bg-white focus:border-[#2864F0] focus:outline-none transition-colors"
                aria-label="Search products"
              />
            </form>

            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl border border-[#DCE1E7] overflow-hidden z-50">
                {searchResults.length === 0 ? (
                  <p className="px-4 py-3 text-xs text-[#616773]">
                    No products matched “{searchQuery}”.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#F0F2F4]">
                    {searchResults.map((p) => (
                      <li key={p.id}>
                        <button
                          type="button"
                          onMouseDown={() => go({ page: 'product', productId: p.id })}
                          className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-[#F4F5F6] text-left cursor-pointer"
                        >
                          <div className="w-10 h-10 rounded-md overflow-hidden bg-[#F4F5F6] shrink-0">
                            <NeoImage src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-[#17191D] truncate">{p.name}</p>
                            <p className="text-xs text-[#616773] font-mono">{p.sku}</p>
                          </div>
                          <span className="text-sm font-bold text-[#2864F0] tabular-nums shrink-0">
                            {formatBDT(p.price)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Right Quick Links + Primary Bag Button */}
          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            <button
              type="button"
              onClick={() => go({ page: 'track_order' })}
              className={`hidden lg:inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap hover:text-[#2864F0] transition-colors cursor-pointer ${
                route.page === 'track_order' ? 'text-[#2864F0]' : 'text-[#30343B]'
              }`}
            >
              <Truck className="w-4 h-4" />
              <span>Track Order</span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2864F0] text-white text-sm font-semibold hover:bg-[#1D50CB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={`Open shopping bag with ${totalCount} items`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="tabular-nums">Bag ({totalCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-lg text-[#17191D] hover:bg-[#F4F5F6] cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Clean Category Navigation Bar (Desktop) */}
        <div className="hidden md:block bg-[#F8F9FB] border-t border-[#E5E8EC]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-10 flex items-center gap-7 text-xs font-semibold text-[#30343B] overflow-x-auto">
            <button
              type="button"
              onClick={() => go({ page: 'home' })}
              className={`whitespace-nowrap shrink-0 hover:text-[#2864F0] transition-colors cursor-pointer ${
                route.page === 'home' ? 'text-[#2864F0]' : ''
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => go({ page: 'shop' })}
              className={`whitespace-nowrap shrink-0 hover:text-[#2864F0] transition-colors cursor-pointer ${
                route.page === 'shop' && !route.categorySlug ? 'text-[#2864F0]' : ''
              }`}
            >
              All Products
            </button>
            {visibleCats.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => go({ page: 'shop', categorySlug: cat.slug })}
                className={`whitespace-nowrap shrink-0 hover:text-[#2864F0] transition-colors cursor-pointer ${
                  route.page === 'shop' && route.categorySlug === cat.slug ? 'text-[#2864F0]' : ''
                }`}
              >
                {cat.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => go({ page: 'about' })}
              className={`whitespace-nowrap shrink-0 hover:text-[#2864F0] transition-colors cursor-pointer ${
                route.page === 'about' ? 'text-[#2864F0]' : ''
              }`}
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => go({ page: 'contact' })}
              className={`whitespace-nowrap shrink-0 hover:text-[#2864F0] transition-colors cursor-pointer ${
                route.page === 'contact' ? 'text-[#2864F0]' : ''
              }`}
            >
              Contact
            </button>
          </div>
        </div>

        {/* Mobile Drawer with Search */}
        {mobileOpen && (
          <div className="md:hidden bg-white border-t border-[#E5E8EC] px-4 py-4 space-y-3">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-[#616773] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#F4F5F6] border border-[#E5E8EC] text-sm"
              />
            </form>
            <div className="space-y-1">
              {[
                { label: 'Home', action: () => go({ page: 'home' }) },
                { label: 'All Products', action: () => go({ page: 'shop' }) },
                ...visibleCats.map((c) => ({
                  label: c.name,
                  action: () => go({ page: 'shop', categorySlug: c.slug }),
                })),
                { label: 'Track Order', action: () => go({ page: 'track_order' }) },
                { label: 'About Us', action: () => go({ page: 'about' }) },
                { label: 'Contact Us', action: () => go({ page: 'contact' }) },
                { label: 'Shopping Bag', action: () => go({ page: 'cart' }) },
                { label: 'Open Admin Panel', action: () => go({ page: 'admin', tab: 'overview' }) },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#17191D] hover:bg-[#F4F5F6]"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>
    </div>
  );
};
