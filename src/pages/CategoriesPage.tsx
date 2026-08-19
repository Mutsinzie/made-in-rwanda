import React from 'react';
import { useApp } from '../context/AppContext';
import { handleImageError } from '../utils/imageUtils';
import { Layers, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';

interface CategoriesPageProps {
  setCurrentView: (view: string) => void;
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({ setCurrentView }) => {
  const { categories, setSelectedCategoryFilter } = useApp();

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategoryFilter(categoryId);
    setCurrentView('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-3xl p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-2">
            <span>🇷🇼 Rwandan Industry Sectors</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Browse Products by Category
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-xl">
            Explore diverse Rwandan production sectors spanning textiles, coffee, technology, electric vehicles, beauty, and construction.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20 text-right">
          <div className="text-xl font-black text-emerald-400">{categories.length}</div>
          <div className="text-[10px] text-slate-300 uppercase font-semibold">Active Categories</div>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map(cat => (
          <div
            key={cat.id}
            onClick={() => handleCategorySelect(cat.id)}
            className="group bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-xl hover:border-emerald-300 transition-all duration-300 overflow-hidden cursor-pointer flex flex-col justify-between"
          >
            <div className="h-44 bg-slate-100 relative overflow-hidden">
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
                onError={e => handleImageError(e, cat.name)}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 text-white">
                <span className="text-[10px] font-bold bg-emerald-500/30 text-emerald-300 px-2 py-0.5 rounded backdrop-blur-md">
                  {cat.itemCount}+ Products
                </span>
                <h3 className="text-lg font-bold mt-1 group-hover:text-emerald-300 transition-colors">
                  {cat.name}
                </h3>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between">
              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                {cat.description}
              </p>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-700 group-hover:text-emerald-900">
                <span>Explore {cat.name}</span>
                <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
