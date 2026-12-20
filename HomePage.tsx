import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  PackageCheck,
  PhoneCall,
  RefreshCw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ASSETS, DEMO_REVIEWS } from '../../data/seedData';
import { ProductCard } from './ProductCard';
import { NeoImage } from '../ui/NeoImage';

type ShowcaseTab = 'all' | 'featured' | 'new' | 'best';

export const HomePage: React.FC = () => {
  const { navigate, products, categories, siteSettings, landingPages } = useStore();
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('all');
  const [slideIdx, setSlideIdx] = useState(0);

  const slides = useMemo(
    () => [
      {
        eyebrow: siteSettings.heroEyebrow,
        title: siteSettings.heroTitle,
        subtitle: siteSettings.heroSubtitle,
        cta: siteSettings.heroPrimaryCta,
        image: siteSettings.heroImage || ASSETS.hero,
        action: () => navigate({ page: 'shop' }),
      },
      {
        eyebrow: 'Titanium Wearables · New Release',
        title: 'Neo Chrono Titanium Watch',
        subtitle: 'Brushed Grade-2 titanium bezel, 1000-nit AMOLED display, and 14-day battery life with Cash on Delivery.',
        cta: 'View Smartwatch',
        image: ASSETS.watch,
        action: () => navigate({ page: 'product', productId: 'prod-chrono-watch' }),
      },
      {
        eyebrow: 'Workspace & Creative Tech',
        title: 'Clean desks. Smarter play.',
        subtitle: 'Shop minimalist Qi wireless desk lamps, weatherproof slings, and modular ModuBot magnetic STEM kits.',
        cta: 'Explore Lifestyle',
        image: ASSETS.lamp,
        action: () => navigate({ page: 'shop', categorySlug: 'lifestyle' }),
      },
    ],
    [siteSettings, navigate]
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const orderedCategories = useMemo(
    () => [...categories].filter((c) => c.visible).sort((a, b) => a.displayOrder - b.displayOrder),
    [categories]
  );

  const orderedProducts = useMemo(
    () => [...products].sort((a, b) => a.manualOrder - b.manualOrder),
    [products]
  );

  const trendingProducts = useMemo(() => orderedProducts.slice(0, 4), [orderedProducts]);

  const tabProducts = useMemo(() => {
    if (activeTab === 'featured') return orderedProducts.filter((p) => p.isFeatured);
    if (activeTab === 'new') return orderedProducts.filter((p) => p.isNewArrival);
    if (activeTab === 'best') return orderedProducts.filter((p) => p.isBestSeller);
    return orderedProducts;
  }, [activeTab, orderedProducts]);

  const publishedPages = landingPages.filter((lp) => lp.status === 'Published');
  const currentSlide = slides[slideIdx];

  return (
    <div className="bg-[#F4F5F6]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-10 sm:space-y-12">
        {/* 1. Split Hero Banner Slider + 2 Stacked Promo Tiles (Gadget-Shop Style) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Main Banner Slider */}
          <div className="lg:col-span-8 relative rounded-2xl overflow-hidden bg-[#17191D] min-h-[340px] sm:min-h-[420px] flex items-end">
            <NeoImage
              src={currentSlide.image}
              alt={currentSlide.title}
              dark
              className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#17191D]/90 via-[#17191D]/55 to-[#17191D]/15" />

            <div className="relative z-10 p-6 sm:p-10 max-w-xl space-y-4">
              <p className="text-xs font-semibold tracking-wider text-[#AEB5BF] uppercase">
                {currentSlide.eyebrow}
              </p>
              <h1 className="font-display font-bold text-[clamp(1.85rem,3.5vw,2.9rem)] leading-[1.08] tracking-tight text-white [text-wrap:balance]">
                {currentSlide.title}
              </h1>
              <p className="text-sm text-[#D4D9E0] leading-relaxed line-clamp-3">
                {currentSlide.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={currentSlide.action}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2864F0] text-white text-sm font-semibold hover:bg-[#1D50CB] transition-colors cursor-pointer"
                >
                  <span>{currentSlide.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'track_order' })}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20 text-white text-sm font-medium hover:bg-white/20 transition-colors cursor-pointer"
                >
                  <span>Track Order</span>
                </button>
              </div>
            </div>

            {/* Slider Controls */}
            <div className="absolute right-4 bottom-4 z-10 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)}
                className="w-8 h-8 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/75 transition-colors cursor-pointer"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5 px-1">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === slideIdx ? 'w-5 bg-white' : 'w-1.5 bg-white/45 hover:bg-white/75'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
                className="w-8 h-8 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/75 transition-colors cursor-pointer"
                aria-label="Next slide"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Stacked Promo Tiles */}
          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <button
              type="button"
              onClick={() => navigate({ page: 'product', productId: 'prod-pulse-buds' })}
              className="group relative rounded-2xl overflow-hidden bg-white border border-[#E5E8EC] min-h-[196px] text-left flex flex-col justify-between p-5 hover:border-[#2864F0]/50 transition-colors cursor-pointer"
            >
              <NeoImage
                src={ASSETS.buds}
                alt="Neo Pulse ANC Earbuds"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#17191D]/85 via-[#17191D]/45 to-transparent" />
              <div className="relative z-10 max-w-[68%] space-y-1">
                <p className="text-[11px] font-semibold text-[#7AA3FF] uppercase">Top Audio Pick</p>
                <h2 className="font-display font-bold text-lg text-white leading-snug">
                  Neo Pulse ANC Earbuds
                </h2>
                <p className="text-xs text-[#D4D9E0]">46dB ANC · 38h Battery</p>
              </div>
              <span className="relative z-10 inline-flex items-center gap-1 text-xs font-semibold text-white">
                <span>Order Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate({ page: 'product', productId: 'prod-modu-mech' })}
              className="group relative rounded-2xl overflow-hidden bg-white border border-[#E5E8EC] min-h-[196px] text-left flex flex-col justify-between p-5 hover:border-[#2864F0]/50 transition-colors cursor-pointer"
            >
              <NeoImage
                src={ASSETS.mech}
                alt="ModuBot STEM Robotics Kit"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#17191D]/85 via-[#17191D]/45 to-transparent" />
              <div className="relative z-10 max-w-[68%] space-y-1">
                <p className="text-[11px] font-semibold text-[#7AA3FF] uppercase">Bundle Offer</p>
                <h2 className="font-display font-bold text-lg text-white leading-snug">
                  ModuBot STEM Kit
                </h2>
                <p className="text-xs text-[#D4D9E0]">Buy 2 Get 1 Free on add-ons</p>
              </div>
              <span className="relative z-10 inline-flex items-center gap-1 text-xs font-semibold text-white">
                <span>Shop Drop</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        </section>

        {/* 2. COD & Service Reassurance Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              icon: <PackageCheck className="w-5 h-5 text-[#2864F0]" />,
              title: 'No Advance Payment',
              desc: '100% Cash on Delivery across BD',
            },
            {
              icon: <Truck className="w-5 h-5 text-[#2864F0]" />,
              title: 'Fast Nationwide Shipping',
              desc: '1–2 Days Dhaka · 3–4 Days Outside',
            },
            {
              icon: <RefreshCw className="w-5 h-5 text-[#2864F0]" />,
              title: '7-Day Easy Exchange',
              desc: 'Check parcel before paying rider',
            },
            {
              icon: <PhoneCall className="w-5 h-5 text-[#2864F0]" />,
              title: 'Phone Confirmation',
              desc: 'Direct Dhaka support on every order',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-xl border border-[#E5E8EC] p-4 flex items-start gap-3"
            >
              <div className="w-9 h-9 rounded-lg bg-[#2864F0]/10 flex items-center justify-center shrink-0">
                {item.icon}
              </div>
              <div className="min-w-0">
                <h3 className="font-display font-semibold text-xs sm:text-sm text-[#17191D] leading-snug">
                  {item.title}
                </h3>
                <p className="text-[11px] text-[#616773] mt-0.5 leading-snug">{item.desc}</p>
              </div>
            </div>
          ))}
        </section>

        {/* 3. Shop by Category Compact Tiles */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display font-bold text-xl sm:text-2xl tracking-tight text-[#17191D]">
              Shop by Category
            </h2>
            <button
              type="button"
              onClick={() => navigate({ page: 'shop' })}
              className="text-xs font-semibold text-[#2864F0] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>All Categories</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {orderedCategories.map((cat) => {
              const count = products.filter((p) => p.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigate({ page: 'shop', categorySlug: cat.slug })}
                  className="group bg-white rounded-xl border border-[#E5E8EC] p-3.5 flex items-center gap-4 text-left hover:border-[#2864F0]/50 transition-colors cursor-pointer"
                >
                  <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#F4F5F6] shrink-0">
                    <NeoImage
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display font-semibold text-sm sm:text-base text-[#17191D] group-hover:text-[#2864F0] transition-colors truncate">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#616773] tabular-nums mt-0.5">
                      {count} products
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#88909C] group-hover:text-[#2864F0] shrink-0" />
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. Trending Gadgets / Best Sellers (4-Column High-Conversion Grid) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-xl sm:text-2xl tracking-tight text-[#17191D]">
                Trending Drops
              </h2>
              <p className="text-xs text-[#616773] mt-0.5">
                Top-selling gadgets ready for Cash on Delivery dispatch.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'shop' })}
              className="px-4 py-2 rounded-lg bg-white border border-[#DCE1E7] text-xs font-semibold text-[#17191D] hover:border-[#17191D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {trendingProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* 5. Campaign Landing Pages Dual Promo Banner */}
        {publishedPages.length > 0 && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {publishedPages.slice(0, 2).map((lp, idx) => {
              const targetProduct = products.find((p) => p.id === lp.featuredProductId);
              return (
                <div
                  key={lp.id}
                  onClick={() => navigate({ page: 'landing', slug: lp.slug })}
                  className={`rounded-xl p-6 sm:p-7 border flex items-center justify-between gap-6 cursor-pointer transition-all hover:-translate-y-0.5 ${
                    idx === 0
                      ? 'bg-[#17191D] text-white border-[#30343B]'
                      : 'bg-white text-[#17191D] border-[#E5E8EC]'
                  }`}
                >
                  <div className="space-y-1.5 min-w-0">
                    <p className={`text-[11px] font-semibold uppercase tracking-wide ${idx === 0 ? 'text-[#7AA3FF]' : 'text-[#2864F0]'}`}>
                      Special Landing Page · /{lp.slug}
                    </p>
                    <h3 className="font-display font-bold text-lg sm:text-xl leading-snug">
                      {lp.title}
                    </h3>
                    <p className={`text-xs line-clamp-2 ${idx === 0 ? 'text-[#AEB5BF]' : 'text-[#616773]'}`}>
                      {targetProduct ? `${targetProduct.name} · Express COD checkout` : lp.seoDescription}
                    </p>
                  </div>
                  <span
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      idx === 0 ? 'bg-[#2864F0] text-white' : 'bg-[#F4F5F6] text-[#17191D]'
                    }`}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              );
            })}
          </section>
        )}

        {/* 6. Full Tabbed Product Catalog (4-Column Grid) */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="font-display font-bold text-xl sm:text-2xl tracking-tight text-[#17191D]">
              Explore Collection
            </h2>

            <div className="inline-flex items-center gap-1 p-1 bg-white rounded-lg border border-[#E5E8EC] self-start overflow-x-auto max-w-full">
              {[
                { key: 'all' as ShowcaseTab, label: 'All Products' },
                { key: 'featured' as ShowcaseTab, label: 'Featured' },
                { key: 'new' as ShowcaseTab, label: 'New Arrivals' },
                { key: 'best' as ShowcaseTab, label: 'Best Sellers' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === tab.key
                      ? 'bg-[#2864F0] text-white'
                      : 'text-[#4A505A] hover:text-[#17191D]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {tabProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* 7. Customer Reviews (Demo) & Brand Story */}
        <section className="bg-white rounded-2xl border border-[#E5E8EC] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#2864F0]">
              <ShieldCheck className="w-4 h-4" />
              <span>About NEO TRENDZ Bangladesh</span>
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#17191D] [text-wrap:balance]">
              {siteSettings.brandStoryTitle}
            </h2>
            <p className="text-sm text-[#4A505A] leading-relaxed">
              {siteSettings.brandStoryBody}
            </p>
            <button
              type="button"
              onClick={() => navigate({ page: 'about' })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2864F0] hover:underline pt-1 cursor-pointer"
            >
              <span>Learn more about us</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-medium text-[#616773]">
              Customer Reviews · Clearly Labeled Demo Content
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {DEMO_REVIEWS.map((rev) => (
                <div key={rev.id} className="p-4 rounded-xl bg-[#F4F5F6] border border-[#E5E8EC] flex flex-col justify-between gap-3">
                  <p className="text-xs text-[#17191D] leading-relaxed">“{rev.quote}”</p>
                  <div className="pt-2 border-t border-[#E5E8EC] text-[11px] text-[#616773]">
                    <p className="font-semibold text-[#17191D]">{rev.name}</p>
                    <p>{rev.location}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
