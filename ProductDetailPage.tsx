import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Minus, Play, Plus, ShoppingBag, Truck, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatBDT } from '../../utils/format';
import { NeoImage } from '../ui/NeoImage';
import { WhatsAppIcon } from '../ui/BrandIcons';
import { ProductCard } from './ProductCard';
import { GlobalCheckout } from './GlobalCheckout';

interface ProductDetailPageProps {
  productId: string;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ productId }) => {
  const { products, categories, navigate, addToCart, logEvent, siteSettings } = useStore();
  const product = products.find((p) => p.id === productId);

  const [selectedColorId, setSelectedColorId] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [activeImage, setActiveImage] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [showQuickCheckout, setShowQuickCheckout] = useState(false);

  useEffect(() => {
    if (!product) return;
    const firstColor = product.colorVariants[0];
    setSelectedColorId(firstColor?.id || '');
    setSelectedSize(product.sizes[0] || '');
    setActiveImage(firstColor?.image || product.images[0] || '');
    setQuantity(1);
    setShowQuickCheckout(false);
    logEvent('ViewContent', `Product: ${product.name}`, `SKU ${product.sku}`, product.price);
  }, [product, logEvent]);

  const category = product ? categories.find((c) => c.id === product.categoryId) : undefined;
  const selectedColor = product?.colorVariants.find((v) => v.id === selectedColorId);

  const gallery = useMemo(() => {
    if (!product) return [];
    const list = [...product.images];
    for (const v of product.colorVariants) {
      if (v.image && !list.includes(v.image)) list.push(v.image);
    }
    return list;
  }, [product]);

  const upsellProduct = useMemo(() => {
    if (!product || product.upsellProductId === 'none' || product.upsellOfferType === 'none') return undefined;
    return products.find((p) => p.id === product.upsellProductId);
  }, [product, products]);

  const suggestedProducts = useMemo(() => {
    if (!product) return [];
    return product.suggestedProductIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [product, products]);

  if (!product) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-24 text-center space-y-4">
        <p className="font-display font-bold text-2xl text-[#17191D]">Product not found</p>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop' })}
          className="px-5 py-2.5 rounded-lg bg-[#17191D] text-white text-sm font-medium cursor-pointer"
        >
          Back to Shop
        </button>
      </div>
    );
  }

  const handleSelectColor = (variantId: string) => {
    setSelectedColorId(variantId);
    const found = product.colorVariants.find((v) => v.id === variantId);
    if (found?.image) {
      setActiveImage(found.image);
    }
  };

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      quantity,
      unitPrice: product.price,
      colorName: selectedColor?.name,
      size: selectedSize,
    });
  };

  const waText = encodeURIComponent(
    `Hello NEO TRENDZ, I would like to ask about "${product.name}" (${formatBDT(product.price)})` +
      (selectedColor ? ` in ${selectedColor.name}` : '') +
      '.'
  );
  const waLink = `https://wa.me/${siteSettings.whatsappNumber}?text=${waText}`;

  return (
    <div className="bg-[#F4F5F6]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8">
        <button
          type="button"
          onClick={() => navigate({ page: 'shop', categorySlug: category?.slug })}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#616773] hover:text-[#17191D] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to {category?.name || 'Shop All'}</span>
        </button>

        {/* Contiguous Purchase Module */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[4/3] bg-white rounded-xl border border-[#E5E8EC] overflow-hidden">
              <NeoImage
                src={activeImage || product.images[0]}
                alt={product.name}
                fallbackLabel={product.name}
                className="w-full h-full object-cover"
              />
              {product.videoUrl && (
                <button
                  type="button"
                  onClick={() => setShowVideoModal(true)}
                  className="absolute bottom-4 right-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#17191D]/90 text-white text-xs font-semibold hover:bg-[#2864F0] transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Watch Demo Video</span>
                </button>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {gallery.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`aspect-[4/3] rounded-lg overflow-hidden bg-white border transition-colors cursor-pointer ${
                      activeImage === img ? 'border-[#2864F0]' : 'border-[#E5E8EC] hover:border-[#AEB5BF]'
                    }`}
                  >
                    <NeoImage src={img} alt={`${product.name} view ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Purchase Panel */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-[#E5E8EC] p-6 sm:p-8 space-y-6 lg:sticky lg:top-28">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#616773]">
                {category?.name || 'Collection'} · SKU {product.sku}
                {product.badge ? ` · ${product.badge}` : ''}
              </p>
              <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#17191D]">
                {product.name}
              </h1>
              <div className="flex items-baseline gap-3 pt-1 tabular-nums">
                <span className="font-display font-bold text-2xl text-[#17191D]">
                  {formatBDT(product.price)}
                </span>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <span className="text-sm text-[#88909C] line-through">
                    {formatBDT(product.compareAtPrice)}
                  </span>
                )}
              </div>
              <p className="text-xs font-medium text-[#15803D]">
                {product.stock > 0 ? `In Stock · ${product.stock} units available` : 'Currently Out of Stock'}
              </p>
            </div>

            <p className="text-sm text-[#4A505A] leading-relaxed">{product.shortDescription}</p>

            {/* Color Variants */}
            {product.colorVariants.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#17191D]">Color</span>
                  <span className="text-[#616773]">{selectedColor?.name}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {product.colorVariants.map((variant) => {
                    const isSelected = variant.id === selectedColorId;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => handleSelectColor(variant.id)}
                        title={variant.name}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#2864F0] bg-[#2864F0]/5 text-[#17191D]'
                            : 'border-[#D8DDE3] text-[#4A505A] hover:border-[#17191D]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: variant.hex }}
                        />
                        <span>{variant.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sizes */}
            {product.sizes.length > 0 && (
              <div className="space-y-2.5">
                <span className="block text-xs font-semibold text-[#17191D]">Size / Edition</span>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                        selectedSize === size
                          ? 'border-[#17191D] bg-[#17191D] text-white'
                          : 'border-[#D8DDE3] text-[#4A505A] hover:border-[#17191D]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center justify-between pt-2 border-t border-[#F0F2F4]">
              <span className="text-xs font-semibold text-[#17191D]">Quantity</span>
              <div className="inline-flex items-center border border-[#D8DDE3] rounded-lg">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 hover:bg-[#F4F5F6] cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 text-sm font-semibold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  className="p-2 hover:bg-[#F4F5F6] cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* CTAs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleAddToCart}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-[#17191D] text-[#17191D] text-sm font-semibold hover:bg-[#F4F5F6] transition-colors disabled:opacity-40 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => {
                  setShowQuickCheckout(true);
                  document.getElementById('product-global-checkout')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-5 py-3 rounded-lg bg-[#2864F0] text-white text-sm font-semibold hover:bg-[#1D50CB] transition-colors disabled:opacity-40 cursor-pointer"
              >
                Order Now
              </button>
            </div>

            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#F4F5F6] border border-[#E5E8EC] text-[#17191D] text-xs font-semibold hover:border-[#16A34A] hover:text-[#15803D] transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#16A34A]" />
              <span>Chat on WhatsApp about this product</span>
            </a>

            <div className="p-3.5 rounded-lg bg-[#F4F5F6] border border-[#E5E8EC] flex items-start gap-2.5 text-xs text-[#4A505A]">
              <Truck className="w-4 h-4 shrink-0 mt-0.5 text-[#2864F0]" />
              <div className="space-y-0.5">
                <p className="font-semibold text-[#17191D]">Cash on Delivery · Check Parcel Before Paying</p>
                <p>No advance payment required. Dhaka ৳70 (1–2 days) · Sub-Dhaka ৳100 · Outside Dhaka ৳120 (3–4 days).</p>
              </div>
            </div>

            {/* Upsell teaser */}
            {upsellProduct && (
              <div className="p-4 rounded-xl bg-[#F4F5F6] border border-[#E5E8EC] space-y-2">
                <p className="text-xs font-semibold text-[#2864F0]">
                  Available Upsell Offer:{' '}
                  {product.upsellOfferType === 'free_delivery'
                    ? 'Free Delivery'
                    : product.upsellOfferType === 'percent_discount'
                    ? `${product.upsellDiscountPercent}% Off Add-On`
                    : 'Buy 2 Get 1 Free Bundle'}
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-white shrink-0">
                    <NeoImage src={upsellProduct.images[0]} alt={upsellProduct.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#17191D] truncate">{upsellProduct.name}</p>
                    <p className="text-xs text-[#616773] tabular-nums">{formatBDT(upsellProduct.price)} · Claim in Order Now</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Inline Global Checkout triggered by Order Now */}
        {showQuickCheckout && (
          <section id="product-global-checkout" className="mt-14 pt-12 border-t border-[#DCE1E7] space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#2864F0]">Global Checkout System</p>
                <h2 className="font-display font-bold text-2xl text-[#17191D]">
                  Complete your Cash on Delivery order
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowQuickCheckout(false)}
                className="p-2 rounded-lg text-[#616773] hover:bg-white cursor-pointer"
                aria-label="Hide checkout form"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <GlobalCheckout
              initialItems={[
                {
                  key: `direct-${product.id}-${selectedColorId}-${selectedSize}`,
                  productId: product.id,
                  quantity,
                  unitPrice: product.price,
                  colorName: selectedColor?.name,
                  size: selectedSize,
                },
              ]}
              sourceLabel={`PDP: ${product.name}`}
            />
          </section>
        )}

        {/* Description & Specifications */}
        <section className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white rounded-xl border border-[#E5E8EC] p-6 sm:p-10">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-[#17191D]">Overview</h2>
            <p className="text-sm text-[#4A505A] leading-relaxed">{product.description}</p>
          </div>
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-[#17191D]">Technical Specifications</h2>
            <dl className="divide-y divide-[#F0F2F4] border-t border-b border-[#F0F2F4]">
              {product.specs.map((spec) => (
                <div key={spec.label} className="py-3 flex justify-between gap-4 text-sm">
                  <dt className="text-[#616773]">{spec.label}</dt>
                  <dd className="font-medium text-[#17191D] text-right">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Manually Selected Suggested Products */}
        {suggestedProducts.length > 0 && (
          <section className="mt-16 pb-10 space-y-6">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#616773]">Curated Pairing</p>
              <h2 className="font-display font-bold text-2xl text-[#17191D]">Suggested Products</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {suggestedProducts.map((sp) => (
                <ProductCard key={sp.id} product={sp} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Demo Video Modal */}
      {showVideoModal && (
        <div
          className="fixed inset-0 z-50 bg-[#17191D]/75 flex items-center justify-center p-4"
          onClick={() => setShowVideoModal(false)}
        >
          <div
            className="bg-[#17191D] text-white rounded-xl max-w-2xl w-full border border-[#30343B] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-[#30343B] flex items-center justify-between">
              <span className="font-display font-semibold text-sm">{product.name} — Product Demonstration</span>
              <button type="button" onClick={() => setShowVideoModal(false)} className="text-[#AEB5BF] hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="aspect-video bg-[#0F1114] relative flex flex-col items-center justify-center gap-3 p-8 text-center">
              <NeoImage src={product.images[0]} alt={product.name} dark className="absolute inset-0 w-full h-full object-cover opacity-30" />
              <div className="relative z-10 space-y-2 max-w-md">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#2864F0] flex items-center justify-center">
                  <Play className="w-6 h-6 text-white fill-current ml-0.5" />
                </div>
                <p className="font-display font-semibold text-lg">Demo Video Slot Configured</p>
                <p className="text-xs text-[#AEB5BF] leading-relaxed">
                  Source URL: <span className="font-mono">{product.videoUrl}</span>. In production, upload an MP4 or attach your hosted product walkthrough video here.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
