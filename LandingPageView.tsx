import React, { useMemo } from 'react';
import { ArrowDown, ArrowLeft } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { sanitizeLandingHtml } from '../../utils/safeHtml';
import { formatBDT } from '../../utils/format';
import { NeoImage } from '../ui/NeoImage';
import { GlobalCheckout } from './GlobalCheckout';

interface LandingPageViewProps {
  slug: string;
  preview?: boolean;
}

export const LandingPageView: React.FC<LandingPageViewProps> = ({ slug, preview = false }) => {
  const { landingPages, products, navigate } = useStore();
  const page = landingPages.find((lp) => lp.slug === slug);

  const sanitized = useMemo(
    () => sanitizeLandingHtml(page?.rawHtml || ''),
    [page?.rawHtml]
  );

  if (!page || (page.status !== 'Published' && !preview)) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-24 text-center space-y-4">
        <p className="font-display font-bold text-2xl text-[#17191D]">Landing page unavailable</p>
        <p className="text-sm text-[#616773]">This campaign page may be in draft mode or removed.</p>
        <button
          type="button"
          onClick={() => navigate({ page: 'home' })}
          className="px-5 py-2.5 rounded-lg bg-[#17191D] text-white text-sm font-medium cursor-pointer"
        >
          Return Home
        </button>
      </div>
    );
  }

  const featuredProduct = products.find((p) => p.id === page.featuredProductId) || products[0];

  const scrollToCheckout = () => {
    document.getElementById('landing-checkout')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-[#F4F5F6]">
      {preview && (
        <div className="bg-[#2864F0] text-white text-xs py-2.5 px-4">
          <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-4">
            <span>
              Preview Mode · Status: {page.status} · Mode: {page.mode === 'html' ? 'Sanitized HTML Import' : 'Visual Sections'}
            </span>
            <button
              type="button"
              onClick={() => navigate({ page: 'admin', tab: 'landing_pages' })}
              className="inline-flex items-center gap-1 font-semibold underline underline-offset-4 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Editor</span>
            </button>
          </div>
        </div>
      )}

      {page.mode === 'html' ? (
        <article className="max-w-[920px] mx-auto px-4 sm:px-6 py-14">
          <div className="bg-white rounded-xl border border-[#E5E8EC] p-6 sm:p-10 space-y-6">
            <div className="pb-4 border-b border-[#F0F2F4] flex flex-wrap items-center justify-between gap-2 text-xs text-[#616773]">
              <span>Custom HTML Landing Page · /{page.slug}</span>
              <span>
                Sanitized safe preview
                {sanitized.removedScripts > 0 || sanitized.removedHandlers > 0
                  ? ` · Blocked ${sanitized.removedScripts} script/unsafe tag(s) & ${sanitized.removedHandlers} handler(s)`
                  : ' · Scripts disabled'}
              </span>
            </div>

            <div
              className="neo-html-preview text-[#17191D]"
              dangerouslySetInnerHTML={{ __html: sanitized.html }}
            />

            <div className="pt-4">
              <button
                type="button"
                onClick={scrollToCheckout}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#2864F0] text-white text-sm font-semibold hover:bg-[#1D50CB] transition-colors cursor-pointer"
              >
                <span>Order Now — {featuredProduct ? formatBDT(featuredProduct.price) : 'Cash on Delivery'}</span>
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        </article>
      ) : (
        <div>
          {page.sections.map((section) => {
            const bgClass =
              section.background === 'dark'
                ? 'bg-[#17191D] text-white'
                : section.background === 'cloud'
                ? 'bg-[#F4F5F6] text-[#17191D]'
                : 'bg-white text-[#17191D]';
            const mutedClass = section.background === 'dark' ? 'text-[#AEB5BF]' : 'text-[#616773]';

            if (section.type === 'hero') {
              return (
                <section key={section.id} className={`${bgClass} border-b border-black/5`}>
                  <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                    <div className="lg:col-span-6 space-y-5">
                      <p className={`text-xs font-medium ${mutedClass}`}>{section.subheading}</p>
                      <h1 className="font-display font-bold text-[clamp(2rem,4vw,3.25rem)] leading-[1.08] tracking-tight [text-wrap:balance]">
                        {section.heading}
                      </h1>
                      <p className={`text-base leading-relaxed ${mutedClass}`}>{section.body}</p>
                      <button
                        type="button"
                        onClick={scrollToCheckout}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#2864F0] text-white text-sm font-semibold hover:bg-[#1D50CB] transition-colors cursor-pointer"
                      >
                        <span>{section.ctaText || 'Order Now'}</span>
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="lg:col-span-6">
                      <div className="aspect-[4/3] rounded-xl overflow-hidden bg-black/10">
                        <NeoImage src={section.image || featuredProduct?.images[0]} alt={section.heading} dark={section.background === 'dark'} className="w-full h-full object-cover" />
                      </div>
                    </div>
                  </div>
                </section>
              );
            }

            if (section.type === 'features' || section.type === 'faq') {
              return (
                <section key={section.id} className={`${bgClass} border-b border-black/5`}>
                  <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 space-y-10">
                    <div className="max-w-xl space-y-2">
                      <p className={`text-xs font-medium ${mutedClass}`}>{section.subheading}</p>
                      <h2 className="font-display font-bold text-3xl tracking-tight">{section.heading}</h2>
                      <p className={`text-sm ${mutedClass}`}>{section.body}</p>
                    </div>
                    <div className={`grid grid-cols-1 ${section.type === 'features' ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-8`}>
                      {(section.items || []).map((item, idx) => (
                        <div key={idx} className="space-y-2 pt-4 border-t border-current/15">
                          <h3 className="font-display font-semibold text-base">{item.title}</h3>
                          <p className={`text-sm leading-relaxed ${mutedClass}`}>{item.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );
            }

            return (
              <section key={section.id} className={`${bgClass} border-b border-black/5`}>
                <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
                  <p className={`text-xs font-medium ${mutedClass}`}>{section.subheading}</p>
                  <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight">{section.heading}</h2>
                  <p className={`text-base leading-relaxed max-w-2xl mx-auto ${mutedClass}`}>{section.body}</p>
                  {section.image && (
                    <div className="aspect-[16/9] rounded-xl overflow-hidden mt-6">
                      <NeoImage src={section.image} alt={section.heading} className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Shared Global Checkout attached to EVERY landing page */}
      {featuredProduct && (
        <section id="landing-checkout" className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#2864F0]">Shared Global Checkout</p>
            <h2 className="font-display font-bold text-3xl tracking-tight text-[#17191D]">
              Order {featuredProduct.name}
            </h2>
            <p className="text-sm text-[#616773]">
              Same reliable Cash on Delivery checkout used across all NEO TRENDZ product and campaign pages.
            </p>
          </div>
          <GlobalCheckout
            initialItems={[
              {
                key: `lp-${page.id}-${featuredProduct.id}`,
                productId: featuredProduct.id,
                quantity: 1,
                unitPrice: featuredProduct.price,
                colorName: featuredProduct.colorVariants[0]?.name,
                size: featuredProduct.sizes[0],
              },
            ]}
            sourceLabel={`Landing: ${page.slug}`}
          />
        </section>
      )}
    </div>
  );
};
