import React, { useState } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { WhatsAppIcon } from '../ui/BrandIcons';

export const AboutPage: React.FC = () => {
  const { siteSettings, navigate } = useStore();
  return (
    <div className="bg-[#F4F5F6] py-16">
      <div className="max-w-[920px] mx-auto px-4 sm:px-6 space-y-10">
        <div className="bg-white rounded-xl border border-[#E5E8EC] p-8 sm:p-12 space-y-6">
          <p className="text-xs font-medium text-[#616773]">About NEO TRENDZ</p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-[#17191D]">
            {siteSettings.brandStoryTitle}
          </h1>
          <p className="text-base text-[#4A505A] leading-relaxed">{siteSettings.aboutMission}</p>
          <p className="text-base text-[#4A505A] leading-relaxed">{siteSettings.brandStoryBody}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#F0F2F4]">
            {[
              { title: 'Technology', desc: 'Audio gear, titanium wearables, and clean charging accessories.' },
              { title: 'Lifestyle', desc: 'Workspace lamps, commuter slings, and refined daily objects.' },
              { title: 'Toys & Creative', desc: 'Modular magnetic STEM systems for curious minds.' },
            ].map((pillar) => (
              <div key={pillar.title} className="space-y-1.5">
                <h2 className="font-display font-semibold text-base text-[#17191D]">{pillar.title}</h2>
                <p className="text-sm text-[#616773]">{pillar.desc}</p>
              </div>
            ))}
          </div>
          <div className="pt-4">
            <button
              type="button"
              onClick={() => navigate({ page: 'shop' })}
              className="px-5 py-2.5 rounded-lg bg-[#17191D] text-white text-sm font-semibold hover:bg-[#2864F0] transition-colors cursor-pointer"
            >
              Explore the Catalog
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { siteSettings, notify } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setSent(true);
    notify('Message logged in demo mode (not sent externally)', 'success');
  };

  return (
    <div className="bg-[#F4F5F6] py-16">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#616773]">Contact Us</p>
            <h1 className="font-display font-bold text-3xl tracking-tight text-[#17191D]">
              Speak with our Dhaka team
            </h1>
            <p className="text-sm text-[#616773] leading-relaxed">
              Questions about sizing, specs, or Cash on Delivery coverage? Reach us through any channel below.
            </p>
          </div>
          <div className="space-y-4 text-sm text-[#4A505A]">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#2864F0] shrink-0 mt-1" />
              <span>{siteSettings.officeAddress}</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-[#2864F0] shrink-0" />
              <span>{siteSettings.contactPhone}</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-[#2864F0] shrink-0" />
              <span>{siteSettings.contactEmail}</span>
            </div>
          </div>
          <a
            href={siteSettings.socialLinks.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#17191D] text-white text-sm font-medium hover:bg-[#16A34A] transition-colors"
          >
            <WhatsAppIcon className="w-4 h-4" />
            <span>Message on WhatsApp</span>
          </a>
        </div>

        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E5E8EC] p-6 sm:p-8">
          {sent ? (
            <div className="py-12 text-center space-y-3">
              <h2 className="font-display font-bold text-xl text-[#17191D]">Demo inquiry received</h2>
              <p className="text-sm text-[#616773]">
                Thank you, {name}. In this prototype, contact messages stay local and are not emailed.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="px-4 py-2 rounded-lg border border-[#D8DDE3] text-xs font-semibold cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-display font-semibold text-lg text-[#17191D]">Send a message (Demo Form)</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="px-3.5 py-2.5 rounded-lg border border-[#D8DDE3] text-sm focus:border-[#2864F0] focus:outline-none"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email (optional)"
                  className="px-3.5 py-2.5 rounded-lg border border-[#D8DDE3] text-sm focus:border-[#2864F0] focus:outline-none"
                />
              </div>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we help?"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8DDE3] text-sm focus:border-[#2864F0] focus:outline-none"
              />
              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-[#2864F0] text-white text-sm font-semibold hover:bg-[#1D50CB] transition-colors cursor-pointer"
              >
                Submit Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

interface PolicyPageProps {
  policyKey: 'privacy' | 'terms' | 'dataProtection' | 'refund';
  title: string;
}

export const PolicyPage: React.FC<PolicyPageProps> = ({ policyKey, title }) => {
  const { siteSettings } = useStore();
  const content = siteSettings.policies[policyKey];

  return (
    <div className="bg-[#F4F5F6] py-16">
      <div className="max-w-[820px] mx-auto px-4 sm:px-6">
        <article className="bg-white rounded-xl border border-[#E5E8EC] p-8 sm:p-12 space-y-6">
          <p className="text-xs font-medium text-[#616773]">NEO TRENDZ Legal & Customer Care</p>
          <h1 className="font-display font-bold text-3xl tracking-tight text-[#17191D]">{title}</h1>
          <div className="space-y-4 text-sm text-[#4A505A] leading-relaxed whitespace-pre-line">
            {content}
          </div>
          <p className="pt-6 border-t border-[#F0F2F4] text-xs text-[#88909C]">
            Editable inside Admin Panel → Website & Footer Management.
          </p>
        </article>
      </div>
    </div>
  );
};

export const CartPage: React.FC = () => {
  const { cart, products, updateCartQty, removeFromCart, navigate } = useStore();
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <div className="bg-[#F4F5F6] py-12 min-h-[65vh]">
      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 space-y-6">
        <h1 className="font-display font-bold text-3xl tracking-tight text-[#17191D]">Shopping Bag</h1>
        {cart.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#E5E8EC] p-14 text-center space-y-3">
            <p className="font-display font-semibold text-lg">Your bag is currently empty</p>
            <button
              type="button"
              onClick={() => navigate({ page: 'shop' })}
              className="px-5 py-2.5 rounded-lg bg-[#17191D] text-white text-sm font-medium cursor-pointer"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
            <ul className="divide-y divide-[#F0F2F4]">
              {cart.map((item) => {
                const prod = products.find((p) => p.id === item.productId);
                return (
                  <li key={item.key} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-display font-semibold text-base text-[#17191D]">{prod?.name}</h3>
                      <p className="text-xs text-[#616773]">{[item.colorName, item.size].filter(Boolean).join(' · ')}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) => updateCartQty(item.key, Number(e.target.value))}
                        className="w-16 px-2.5 py-1.5 rounded-lg border border-[#D8DDE3] text-sm tabular-nums"
                      />
                      <span className="font-semibold text-sm tabular-nums w-24 text-right">
                        ৳{(item.unitPrice * item.quantity).toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        className="text-xs text-[#DC2626] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="bg-[#F4F5F6] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#E5E8EC]">
              <div>
                <p className="text-xs text-[#616773]">Subtotal (before district delivery fee)</p>
                <p className="font-display font-bold text-2xl text-[#17191D] tabular-nums">
                  ৳{subtotal.toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate({ page: 'checkout' })}
                className="px-6 py-3 rounded-lg bg-[#2864F0] text-white text-sm font-semibold hover:bg-[#1D50CB] transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
