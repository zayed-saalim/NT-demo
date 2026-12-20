import React from 'react';
import { ShoppingCart } from 'lucide-react';
import { Product } from '../../types/store';
import { useStore } from '../../context/StoreContext';
import { formatBDT } from '../../utils/format';
import { NeoImage } from '../ui/NeoImage';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { navigate, categories, addToCart } = useStore();
  const category = categories.find((c) => c.id === product.categoryId);
  const primaryImage = product.images[0];

  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart({
      productId: product.id,
      quantity: 1,
      unitPrice: product.price,
      colorName: product.colorVariants[0]?.name,
      size: product.sizes[0],
    });
  };

  const handleOrderNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart({
      productId: product.id,
      quantity: 1,
      unitPrice: product.price,
      colorName: product.colorVariants[0]?.name,
      size: product.sizes[0],
    });
    navigate({ page: 'checkout' });
  };

  return (
    <article
      onClick={() => navigate({ page: 'product', productId: product.id })}
      className="group bg-white rounded-xl border border-[#E5E8EC] overflow-hidden flex flex-col h-full cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2864F0]/50"
    >
      <div className="relative aspect-[4/3] bg-[#F8F9FB] overflow-hidden border-b border-[#F0F2F4]">
        <NeoImage
          src={primaryImage}
          alt={product.name}
          fallbackLabel={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
        />
        {discountPct > 0 && (
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-[#17191D] text-white text-[11px] font-bold tabular-nums">
            -{discountPct}%
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1 gap-2.5">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#616773]">
          <span className="truncate font-medium">{category?.name || 'Gadgets'}</span>
          <span className={product.stock > 0 ? 'text-[#15803D] font-medium shrink-0' : 'text-[#DC2626] font-medium shrink-0'}>
            {product.stock > 0 ? 'In Stock' : 'Out'}
          </span>
        </div>

        <h3 className="font-display font-semibold text-sm sm:text-[15px] text-[#17191D] leading-snug line-clamp-2 group-hover:text-[#2864F0] transition-colors">
          {product.name}
        </h3>

        {product.colorVariants.length > 0 && (
          <div className="flex items-center gap-1.5" aria-label="Color options">
            {product.colorVariants.map((variant) => (
              <span
                key={variant.id}
                title={variant.name}
                className="w-2.5 h-2.5 rounded-full border border-black/20"
                style={{ backgroundColor: variant.hex }}
              />
            ))}
            {product.badge && (
              <span className="text-[11px] text-[#616773] ml-1">· {product.badge}</span>
            )}
          </div>
        )}

        <div className="pt-2 mt-auto space-y-3">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="font-display font-bold text-base text-[#17191D]">
              {formatBDT(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-[#88909C] line-through">
                {formatBDT(product.compareAtPrice)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleOrderNow}
              className="flex-1 py-2 px-3 rounded-lg bg-[#2864F0] text-white text-xs font-semibold hover:bg-[#1D50CB] transition-colors disabled:opacity-40 whitespace-nowrap cursor-pointer"
            >
              Order Now
            </button>
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleQuickAdd}
              className="p-2 rounded-lg bg-[#F4F5F6] border border-[#E5E8EC] text-[#17191D] hover:bg-[#17191D] hover:text-white transition-colors disabled:opacity-40 shrink-0 cursor-pointer"
              aria-label={`Add ${product.name} to bag`}
              title="Add to Bag"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
