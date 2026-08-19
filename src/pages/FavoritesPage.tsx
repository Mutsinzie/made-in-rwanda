import React from 'react';
import { useApp } from '../context/AppContext';
import { ProductCard } from '../components/ProductCard';
import { Heart, ArrowRight, ShoppingBag } from 'lucide-react';

interface FavoritesPageProps {
  setCurrentView: (view: string) => void;
}

export const FavoritesPage: React.FC<FavoritesPageProps> = ({ setCurrentView }) => {
  const { favorites, t } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-rose-950 via-slate-900 to-rose-950 text-white rounded-3xl p-8 shadow-xl flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-wider mb-2">
            <Heart className="w-4 h-4 fill-current" />
            <span>Saved Wishlist</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            My Favorite Products
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Keep track of Rwandan-made items you love, request quotes, or purchase anytime.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20 text-right">
          <div className="text-xl font-black text-rose-400">{favorites.length}</div>
          <div className="text-[10px] text-slate-300 uppercase font-semibold">Saved Items</div>
        </div>
      </div>

      {/* Grid */}
      {favorites.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 p-8 space-y-4">
          <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto">
            <Heart className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Your wishlist is empty</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Click the heart icon on any product card across the marketplace to save it here for later.
          </p>
          <button
            onClick={() => setCurrentView('products')}
            className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs transition-colors shadow-sm inline-flex items-center gap-2"
          >
            <span>Explore Products</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
