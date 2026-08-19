import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ProductCard } from '../components/ProductCard';
import { BusinessCard } from '../components/BusinessCard';
import { Product, Business } from '../types';
import { api } from '../services/api';
import { handleImageError } from '../utils/imageUtils';
import { RwandaMapLogo } from '../components/RwandaMapLogo';
import {
  Search,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Building2,
  TrendingUp,
  Clock,
  Layers,
  MapPin,
  ChevronRight,
  CheckCircle2,
  Heart,
  Award,
  Globe2,
  Coins
} from 'lucide-react';

interface HomePageProps {
  setCurrentView: (view: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ setCurrentView }) => {
  const {
    t,
    categories,
    globalSearchQuery,
    setGlobalSearchQuery,
    setSelectedCategoryFilter,
    setSelectedDistrictFilter,
    openProductDetails
  } = useApp();

  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [popularProducts, setPopularProducts] = useState<Product[]>([]);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [featuredBusinesses, setFeaturedBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  // Quick Hero Search Local state
  const [heroSearch, setHeroSearch] = useState('');
  const [heroCategory, setHeroCategory] = useState('all');
  const [heroDistrict, setHeroDistrict] = useState('all');

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        setLoading(true);
        const [prodRes, bizRes] = await Promise.all([
          api.getProducts(),
          api.getBusinesses()
        ]);

        const allProds = prodRes.products || [];
        setFeaturedProducts(allProds.filter(p => p.featured));
        setPopularProducts([...allProds].sort((a, b) => b.views + b.likesCount * 3 - (a.views + a.likesCount * 3)).slice(0, 6));
        setRecentProducts([...allProds].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6));
        setFeaturedBusinesses(bizRes.businesses || []);
      } catch (err) {
        console.error('Failed to load homepage data', err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setGlobalSearchQuery(heroSearch);
    setSelectedCategoryFilter(heroCategory);
    setSelectedDistrictFilter(heroDistrict);
    setCurrentView('products');
  };

  const handleCategoryClick = (catId: string) => {
    setSelectedCategoryFilter(catId);
    setCurrentView('products');
  };

  const handleBusinessSelect = (biz: Business) => {
    setCurrentView('businesses');
  };

  return (
    <div className="space-y-16 animate-fade-in">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-slate-950 text-white rounded-3xl mx-4 sm:mx-6 lg:mx-8 mt-4 border border-slate-800 shadow-2xl">
        {/* Background Image with Deep Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1920&q=80"
            alt="Rwandan Heritage & Innovation"
            className="w-full h-full object-cover opacity-25 scale-105"
            referrerPolicy="no-referrer"
            onError={e => handleImageError(e, 'default')}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-emerald-950/60" />
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 sm:px-10 py-16 sm:py-24 text-center">
          {/* Official Badge Pill with Rwanda Map */}
          <div className="inline-flex items-center gap-2.5 bg-slate-900/80 border border-emerald-500/40 backdrop-blur-md px-4 py-2 rounded-full text-xs font-bold text-emerald-300 mb-6 shadow-xl">
            <RwandaMapLogo size="sm" />
            <span className="tracking-wide">OFFICIAL REPUBLIC OF RWANDA DISCOVERY & MARKETPLACE</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-tight">
            Discover Products <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 bg-clip-text text-transparent">
              Made in Rwanda
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            Discover quality products, brands, and businesses from Rwanda — from high-altitude specialty coffee and bespoke luxury fashion to electric mobility and handcrafted heritage — all in one place.
          </p>

          {/* Dual Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
            <button
              onClick={() => setCurrentView('products')}
              className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-sm transition-all shadow-lg shadow-emerald-950/50 flex items-center gap-2 hover:scale-[1.02]"
            >
              <span>{t('exploreProducts')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentView('businesses')}
              className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl text-sm border border-white/20 backdrop-blur-md transition-all flex items-center gap-2"
            >
              <Building2 className="w-4 h-4 text-emerald-400" />
              <span>{t('discoverBusinesses')}</span>
            </button>
          </div>

          {/* Integrated Quick Search Box */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-10 bg-white p-3 rounded-2xl shadow-2xl border border-slate-200 text-slate-800 grid grid-cols-1 md:grid-cols-12 gap-2 max-w-4xl mx-auto text-left"
          >
            {/* Search keyword */}
            <div className="md:col-span-5 relative">
              <label className="block text-[10px] font-bold text-slate-400 uppercase ml-3">
                Search Keyword
              </label>
              <div className="flex items-center px-3 py-1.5">
                <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={e => setHeroSearch(e.target.value)}
                  placeholder="e.g. Linen Shirt, Coffee, Moto, Agaseke..."
                  className="w-full text-xs font-semibold focus:outline-none text-slate-900 placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Category picker */}
            <div className="md:col-span-3 border-t md:border-t-0 md:border-l border-slate-200 pt-1.5 md:pt-0 pl-0 md:pl-2">
              <label className="block text-[10px] font-bold text-slate-400 uppercase ml-2">
                Category
              </label>
              <select
                value={heroCategory}
                onChange={e => setHeroCategory(e.target.value)}
                className="w-full px-2 py-1.5 text-xs font-semibold text-slate-800 bg-transparent focus:outline-none"
              >
                <option value="all">All Rwandan Categories</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* District picker */}
            <div className="md:col-span-2 border-t md:border-t-0 md:border-l border-slate-200 pt-1.5 md:pt-0 pl-0 md:pl-2">
              <label className="block text-[10px] font-bold text-slate-400 uppercase ml-2">
                Location
              </label>
              <select
                value={heroDistrict}
                onChange={e => setHeroDistrict(e.target.value)}
                className="w-full px-2 py-1.5 text-xs font-semibold text-slate-800 bg-transparent focus:outline-none"
              >
                <option value="all">All Districts</option>
                <option value="Gasabo">Gasabo (Kigali)</option>
                <option value="Kicukiro">Kicukiro (Kigali)</option>
                <option value="Nyarugenge">Nyarugenge (Kigali)</option>
                <option value="Musanze">Musanze</option>
                <option value="Rubavu">Rubavu</option>
                <option value="Huye">Huye</option>
                <option value="Rulindo">Rulindo</option>
                <option value="Rwamagana">Rwamagana</option>
              </select>
            </div>

            {/* Search Submit */}
            <div className="md:col-span-2 flex items-center">
              <button
                type="submit"
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-emerald-950/20"
              >
                <Search className="w-4 h-4" />
                <span>Search</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 2. CATEGORY SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
              Product Categories
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-0.5">
              Explore Rwandan Sectors
            </h2>
          </div>
          <button
            onClick={() => setCurrentView('categories')}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 hover:underline"
          >
            <span>{t('viewAll')} ({categories.length})</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.slice(0, 8).map(cat => (
            <div
              key={cat.id}
              onClick={() => handleCategoryClick(cat.id)}
              className="group relative h-48 rounded-2xl overflow-hidden cursor-pointer shadow-xs hover:shadow-xl border border-slate-200/80 transition-all duration-300"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                referrerPolicy="no-referrer"
                onError={e => handleImageError(e, cat.name)}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent group-hover:from-emerald-950/90 transition-colors" />

              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/30 text-emerald-300 px-2 py-0.5 rounded-md backdrop-blur-md">
                  {cat.itemCount}+ Products
                </span>
                <h3 className="font-bold text-base sm:text-lg leading-tight mt-1 group-hover:text-amber-300 transition-colors">
                  {cat.name}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. VERIFIED MADE IN RWANDA FEATURED PRODUCTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 uppercase tracking-wider">
              <span>🇷🇼</span>
              <span>Official Verification</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-0.5">
              {t('featuredProducts')}
            </h2>
          </div>
          <button
            onClick={() => setCurrentView('products')}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 hover:underline"
          >
            <span>{t('viewAll')}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProducts.slice(0, 6).map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. WHY MADE IN RWANDA? BANNER SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-emerald-900 via-teal-950 to-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden">
          <div className="max-w-2xl relative z-10 space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30">
              <Award className="w-3.5 h-3.5" />
              <span>{t('whyTitle')}</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">
              Empowering Rwandan Innovation & Sustainable Growth
            </h2>

            <p className="text-sm text-slate-300 leading-relaxed">
              Every purchase of a Rwandan-made product strengthens local value chains, creates high-skill employment for our youth, and accelerates our nation’s transition into a regional powerhouse of quality manufacturing.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left">
              <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15">
                <div className="text-2xl font-black text-amber-400">100%</div>
                <div className="text-xs font-bold text-white mt-1">Locally Sourced & Handcrafted</div>
                <div className="text-[11px] text-slate-300 mt-1">Direct from Rwandan farmers & artisans.</div>
              </div>

              <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15">
                <div className="text-2xl font-black text-emerald-400">✓ RDB</div>
                <div className="text-xs font-bold text-white mt-1">Verified Standards</div>
                <div className="text-[11px] text-slate-300 mt-1">Audited origin & quality assurance.</div>
              </div>

              <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15">
                <div className="text-2xl font-black text-sky-400">30+</div>
                <div className="text-xs font-bold text-white mt-1">Districts Connected</div>
                <div className="text-[11px] text-slate-300 mt-1">From Kigali to Musanze & Kirehe.</div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setCurrentView('about')}
                className="px-5 py-2.5 bg-white text-slate-900 font-bold rounded-xl text-xs hover:bg-slate-100 transition-colors shadow-md flex items-center gap-1.5"
              >
                <span>Read Full Made in Rwanda Story</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. POPULAR IN RWANDA SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 uppercase tracking-wider">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <span>Trending in Kigali & Countrywide</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-0.5">
              {t('popularProducts')}
            </h2>
          </div>
          <button
            onClick={() => setCurrentView('products')}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 hover:underline"
          >
            <span>{t('viewAll')}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {popularProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. FEATURED RWANDAN BUSINESSES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-slate-50 py-14 rounded-3xl border border-slate-200">
        <div className="flex items-end justify-between mb-8 px-4 sm:px-0">
          <div>
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
              Makers & Innovators
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-0.5">
              {t('featuredBusinesses')}
            </h2>
          </div>
          <button
            onClick={() => setCurrentView('businesses')}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 hover:underline"
          >
            <span>{t('viewAll')} ({featuredBusinesses.length})</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredBusinesses.slice(0, 6).map(biz => (
            <BusinessCard key={biz.id} business={biz} onSelect={handleBusinessSelect} />
          ))}
        </div>
      </section>

      {/* 7. RECENTLY ADDED */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 uppercase tracking-wider">
              <Clock className="w-4 h-4 text-emerald-600" />
              <span>Fresh Off The Workshop</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-0.5">
              {t('recentlyAdded')}
            </h2>
          </div>
          <button
            onClick={() => setCurrentView('products')}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1 hover:underline"
          >
            <span>{t('viewAll')}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {recentProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
};
