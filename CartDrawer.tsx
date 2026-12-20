import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatBDT } from '../../utils/format';
import { NeoImage } from '../ui/NeoImage';

export const CartDrawer: React.FC = () => {
  const { cart, cartOpen, setCartOpen, products, updateCartQty, removeFromCart, navigate } = useStore();

  if (!cartOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <div
        className="fixed inset-0 bg-[#17191D]/50 backdrop-blur-[2px]"
        onClick={() => setCartOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-white h-full flex flex-col border-l border-[#E5E8EC]">
        <div className="px-6 py-4 border-b border-[#E5E8EC] flex items-center justify-between">
          <div className="flex items-center gap-2 font-display font-semibold text-base text-[#17191D]">
            <ShoppingBag className="w-4 h-4" />
            <span>Your Bag ({cart.reduce((s, i) => s + i.quantity, 0)})</span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="p-2 rounded-lg text-[#616773] hover:bg-[#F4F5F6] cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-12">
              <ShoppingBag className="w-10 h-10 text-[#AEB5BF]" strokeWidth={1.5} />
              <p className="font-display font-semibold text-base text-[#17191D]">Your bag is empty</p>
              <p className="text-sm text-[#616773] max-w-xs">
                Explore NEO TRENDZ technology, lifestyle gear, and creative toys to begin.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate({ page: 'shop' });
                }}
                className="mt-2 px-5 py-2.5 rounded-lg bg-[#17191D] text-white text-sm font-medium hover:bg-[#2864F0] transition-colors cursor-pointer"
              >
                Browse Products
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#F0F2F4]">
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                return (
                  <li key={item.key} className="py-4 flex gap-4">
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#F4F5F6] shrink-0">
                      <NeoImage
                        src={product?.images[0]}
                        alt={product?.name || 'Product'}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-display font-semibold text-sm text-[#17191D] truncate">
                          {product?.name || 'Product'}
                        </h4>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          className="text-[#88909C] hover:text-[#DC2626] shrink-0 cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-[#616773] mt-0.5">
                        {[item.colorName, item.size, item.isUpsell ? 'Upsell Offer' : '']
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#D8DDE3] rounded-lg">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, item.quantity - 1)}
                            className="p-1.5 hover:bg-[#F4F5F6] cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-medium tabular-nums">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, item.quantity + 1)}
                            className="p-1.5 hover:bg-[#F4F5F6] cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-[#17191D] tabular-nums">
                          {formatBDT(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-[#E5E8EC] p-6 space-y-4 bg-[#F4F5F6]">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#616773]">Subtotal (Cash on Delivery)</span>
              <span className="font-display font-bold text-base text-[#17191D] tabular-nums">
                {formatBDT(subtotal)}
              </span>
            </div>
            <p className="text-xs text-[#616773]">
              Delivery charge calculated by district at checkout (Dhaka ৳70, Sub-Dhaka ৳100, Outside Dhaka ৳120).
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate({ page: 'cart' });
                }}
                className="px-4 py-2.5 rounded-lg border border-[#17191D] text-[#17191D] text-sm font-medium hover:bg-white transition-colors cursor-pointer"
              >
                View Bag
              </button>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate({ page: 'checkout' });
                }}
                className="px-4 py-2.5 rounded-lg bg-[#2864F0] text-white text-sm font-medium hover:bg-[#1D50CB] transition-colors cursor-pointer"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
