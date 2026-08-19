import React from 'react';
import { Product } from '../types';
import { useApp } from '../context/AppContext';
import { handleImageError } from '../utils/imageUtils';
import { Heart, MapPin, CheckCircle, ArrowRight, Eye, ShieldCheck, Sparkles, Building2 } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onSelect?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect }) => {
  const {
    formatPrice,
    favoriteIds,
    toggleFavorite,
    openProductDetails,
    openOrderModal,
    t
  } = useApp();

  const isFavorited = favoriteIds.has(product.id);

  const handleCardClick = () => {
    if (onSelect) {
      onSelect(product);
    } else {
      openProductDetails(product);
    }
  };

  const getAvailabilityBadge = (avail: Product['availability']) => {
    switch (avail) {
      case 'in_stock':
        return { label: t('inStock'), bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
      case 'made_to_order':
        return { label: t('madeToOrder'), bg: 'bg-sky-50 text-sky-700 border-sky-200' };
      case 'pre_order':
        return { label: t('preOrder'), bg: 'bg-amber-50 text-amber-700 border-amber-200' };
      case 'out_of_stock':
        return { label: t('outOfStock'), bg: 'bg-rose-50 text-rose-700 border-rose-200' };
    }
  };

  const availBadge = getAvailabilityBadge(product.availability);

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-emerald-300 transition-all duration-300 flex flex-col overflow-hidden relative">
      {/* Top Image Container */}
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden cursor-pointer" onClick={handleCardClick}>
        <img
          src={product.images[0] || 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={e => handleImageError(e, product.categoryName)}
        />

        {/* Gradient Overlay on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        {/* Verified Badge */}
        {product.verifiedMadeInRwanda && (
          <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md text-white text-[11px] font-bold py-1 px-2.5 rounded-full border border-emerald-400/40 flex items-center gap-1.5 shadow-md">
            <span>🇷🇼</span>
            <span className="tracking-tight text-emerald-300">Made in Rwanda</span>
          </div>
        )}

        {/* Favorite Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(product);
          }}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all shadow-md ${
            isFavorited
              ? 'bg-rose-600 text-white scale-110'
              : 'bg-white/80 hover:bg-white text-slate-700 hover:text-rose-600'
          }`}
          title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart className="w-4 h-4 fill-current" />
        </button>

        {/* Availability Tag */}
        <div className="absolute bottom-3 left-3">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border backdrop-blur-md shadow-xs ${availBadge.bg}`}>
            {availBadge.label}
          </span>
        </div>

        {/* Category tag */}
        <div className="absolute bottom-3 right-3">
          <span className="text-[10px] font-semibold text-white bg-slate-900/75 backdrop-blur-md px-2 py-0.5 rounded-md">
            {product.categoryName}
          </span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Brand & Model */}
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-semibold text-emerald-800 tracking-tight uppercase text-[11px]">
              {product.brand}
            </span>
            {product.model && (
              <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[10px] font-medium truncate max-w-[120px]">
                {product.model}
              </span>
            )}
          </div>

          {/* Product Title */}
          <h3
            onClick={handleCardClick}
            className="font-bold text-slate-900 text-base leading-snug group-hover:text-emerald-700 transition-colors line-clamp-2 cursor-pointer mb-2"
          >
            {product.name}
          </h3>

          {/* Seller / Business info */}
          <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-3 bg-slate-50 p-2 rounded-lg border border-slate-100">
            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-medium truncate flex-1">{product.businessName}</span>
            <span className="flex items-center gap-0.5 text-slate-500 shrink-0 text-[11px]">
              <MapPin className="w-3 h-3 text-slate-400" />
              {product.district || product.location}
            </span>
          </div>
        </div>

        {/* Price & Action Row */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 mt-auto">
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Price</div>
            <div className="text-lg font-black text-slate-900 tracking-tight leading-none text-emerald-900">
              {formatPrice(product.price)}
            </div>
            {product.originalPrice && product.originalPrice > product.price && (
              <div className="text-[11px] text-slate-400 line-through">
                {formatPrice(product.originalPrice)}
              </div>
            )}
          </div>

          <button
            onClick={handleCardClick}
            className="px-3.5 py-2 bg-slate-900 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1 shadow-sm group-hover:shadow-md"
          >
            <span>{t('viewProduct')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
