import React from 'react';
import { useStore } from '../../context/StoreContext';
import {
  FacebookIcon,
  InstagramIcon,
  NeoLogoMark,
  TikTokIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from '../ui/BrandIcons';

export const StoreFooter: React.FC = () => {
  const { navigate, siteSettings, categories, landingPages } = useStore();
  const publishedPages = landingPages.filter((lp) => lp.status === 'Published');
  const visibleCats = [...categories].filter((c) => c.visible).sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <footer className="bg-[#17191D] text-[#F4F5F6] border-t border-[#30343B] no-print">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-[#30343B]">
          <div className="lg:col-span-2 space-y-4">
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="flex items-center gap-2.5 font-display font-bold text-xl tracking-tight text-white cursor-pointer"
            >
              <NeoLogoMark className="w-6 h-6 text-white" />
              <span>NEO TRENDZ</span>
            </button>
            <p className="text-sm text-[#AEB5BF] leading-relaxed max-w-sm">
              {siteSettings.footerTagline}
            </p>
            <div className="space-y-1 text-xs text-[#AEB5BF]">
              <p>{siteSettings.officeAddress}</p>
              <p>{siteSettings.contactPhone} · {siteSettings.contactEmail}</p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              {[
                { label: 'Facebook', href: siteSettings.socialLinks.facebook, icon: <FacebookIcon /> },
                { label: 'Instagram', href: siteSettings.socialLinks.instagram, icon: <InstagramIcon /> },
                { label: 'YouTube', href: siteSettings.socialLinks.youtube, icon: <YouTubeIcon /> },
                { label: 'TikTok', href: siteSettings.socialLinks.tiktok, icon: <TikTokIcon /> },
                { label: 'WhatsApp', href: siteSettings.socialLinks.whatsapp, icon: <WhatsAppIcon /> },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="w-9 h-9 rounded-lg border border-[#30343B] flex items-center justify-center text-[#AEB5BF] hover:text-white hover:border-[#2864F0] hover:bg-[#2864F0] transition-colors"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-display font-semibold text-sm text-white mb-4">Collections</h3>
            <ul className="space-y-2.5 text-sm text-[#AEB5BF]">
              <li>
                <button type="button" onClick={() => navigate({ page: 'shop' })} className="hover:text-white transition-colors cursor-pointer">
                  Shop All
                </button>
              </li>
              {visibleCats.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'shop', categorySlug: cat.slug })}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
              {publishedPages.map((lp) => (
                <li key={lp.id}>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'landing', slug: lp.slug })}
                    className="hover:text-white transition-colors text-left cursor-pointer"
                  >
                    {lp.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display font-semibold text-sm text-white mb-4">Company</h3>
            <ul className="space-y-2.5 text-sm text-[#AEB5BF]">
              <li>
                <button type="button" onClick={() => navigate({ page: 'track_order' })} className="hover:text-white transition-colors cursor-pointer">
                  Track Order
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate({ page: 'about' })} className="hover:text-white transition-colors cursor-pointer">
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate({ page: 'contact' })} className="hover:text-white transition-colors cursor-pointer">
                  Contact Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate({ page: 'cart' })} className="hover:text-white transition-colors cursor-pointer">
                  Shopping Bag
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate({ page: 'admin', tab: 'overview' })} className="hover:text-white transition-colors cursor-pointer">
                  Admin Dashboard
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display font-semibold text-sm text-white mb-4">Policies</h3>
            <ul className="space-y-2.5 text-sm text-[#AEB5BF]">
              <li>
                <button type="button" onClick={() => navigate({ page: 'privacy' })} className="hover:text-white transition-colors cursor-pointer">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate({ page: 'terms' })} className="hover:text-white transition-colors cursor-pointer">
                  Terms & Conditions
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate({ page: 'data_protection' })} className="hover:text-white transition-colors cursor-pointer">
                  Customer Data Protection
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate({ page: 'refund' })} className="hover:text-white transition-colors cursor-pointer">
                  Return & Refund Policy
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#AEB5BF]">
          <p>© {new Date().getFullYear()} NEO TRENDZ Bangladesh. Interactive prototype using synthetic demo data.</p>
          <p>Payment Method: Cash on Delivery · Dhaka, Sub-Dhaka & Nationwide</p>
        </div>
      </div>
    </footer>
  );
};
