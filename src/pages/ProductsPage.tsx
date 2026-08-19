import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { ProductCard } from '../components/ProductCard';
import { Product } from '../types';
import { api } from '../services/api';
import {
  Search,
  Filter,
  SlidersHorizontal,
  X,
  Check,
  ChevronDown,
  Sparkles,
  MapPin,
  Tag,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';

export const ProductsPage: React.FC = () => {
  const {
    t,
    categories,
    globalSearchQuery,
    setGlobalSearchQuery,
    selectedCategoryFilter,
    setSelectedCategoryFilter,
    selectedDistrictFilter,
    setSelectedDistrictFilter,
    formatPrice
  } = useApp();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Filters State
  const [search, setSearch] = useState(globalSearchQuery);
  const [selectedCategory, setSelectedCategory] = useState(selectedCategoryFilter);
  const [selectedDistrict, setSelectedDistrict] = useState(selectedDistrictFilter);
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [selectedAvailability, setSelectedAvailability] = useState('all');
  const [maxPrice, setMaxPrice] = useState<number>(30000000);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'popular' | 'newest'>('featured');

  // Sync with global search query if changed from navbar
  useEffect(() => {
    setSearch(globalSearchQuery);
  }, [globalSearchQuery]);

  useEffect(() => {
    setSelectedCategory(selectedCategoryFilter);
  }, [selectedCategoryFilter]);

  useEffect(() => {
    setSelectedDistrict(selectedDistrictFilter);
  }, [selectedDistrictFilter]);

  // Load products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await api.getProducts();
        setProducts(res.products || []);
      } catch (err) {
        console.error('Failed to load products', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Extract unique brands and districts
  const brands = useMemo(() => {
    const set = new Set<string>();
    products.forEach(p => {
      if (p.brand) set.add(p.brand);
    });
    return Array.from(set).sort();
  }, [products]);

  const districts = useMemo(() => {
    const set = new Set<string>();
    products.forEach(p => {
      if (p.district) set.add(p.district);
      if (p.location) set.add(p.location);
    });
    return Array.from(set).sort();
  }, [products]);

  // Filter & sort logic
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      // Search
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = p.name.toLowerCase().includes(q);
        const matchBrand = p.brand.toLowerCase().includes(q);
        const matchModel = p.model ? p.model.toLowerCase().includes(q) : false;
        const matchCat = p.categoryName.toLowerCase().includes(q);
        const matchDesc = p.description.toLowerCase().includes(q);
        const matchBiz = p.businessName.toLowerCase().includes(q);
        if (!matchName && !matchBrand && !matchModel && !matchCat && !matchDesc && !matchBiz) {
          return false;
        }
      }

      // Category
      if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) {
        return false;
      }

      // District
      if (selectedDistrict !== 'all') {
        const loc = (p.district || p.location || '').toLowerCase();
        if (!loc.includes(selectedDistrict.toLowerCase())) {
          return false;
        }
      }

      // Brand
      if (selectedBrand !== 'all' && p.brand !== selectedBrand) {
        return false;
      }

      // Verified Made in Rwanda
      if (onlyVerified && !p.verifiedMadeInRwanda) {
        return false;
      }

      // Availability
      if (selectedAvailability !== 'all' && p.availability !== selectedAvailability) {
        return false;
      }

      // Price Range
      if (p.price > maxPrice) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'popular') return (b.views + b.likesCount * 2) - (a.views + a.likesCount * 2);
      if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      // Default: featured first
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return 0;
    });
  }, [products, search, selectedCategory, selectedDistrict, selectedBrand, onlyVerified, selectedAvailability, maxPrice, sortBy]);

  const handleResetFilters = () => {
    setSearch('');
    setGlobalSearchQuery('');
    setSelectedCategory('all');
    setSelectedCategoryFilter('all');
    setSelectedDistrict('all');
    setSelectedDistrictFilter('all');
    setSelectedBrand('all');
    setOnlyVerified(false);
    setSelectedAvailability('all');
    setMaxPrice(30000000);
    setSortBy('featured');
  };

  const hasActiveFilters =
    search !== '' ||
    selectedCategory !== 'all' ||
    selectedDistrict !== 'all' ||
    selectedBrand !== 'all' ||
    onlyVerified ||
    selectedAvailability !== 'all' ||
    maxPrice < 30000000;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-3xl p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-2">
            <span>🇷🇼 Product Discovery Hub</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Explore Made in Rwanda Products
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-xl">
            Browse authentic local craftsmanship, automotive assembly, agro-processing, fashion, and technology.
          </p>
        </div>

        {/* Quick Stats Pill */}
        <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20">
          <div className="text-right">
            <div className="text-xl font-black text-emerald-400">{filteredProducts.length}</div>
            <div className="text-[10px] text-slate-300 font-medium uppercase">Products Available</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Filters Sidebar + Products Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Sidebar Filters */}
        <div className="hidden lg:block lg:col-span-3 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6 sticky top-28">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
              <Filter className="w-4 h-4 text-emerald-700" />
              <span>Filter Products</span>
            </div>
            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="text-xs font-semibold text-rose-600 hover:text-rose-800 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Verified Toggle */}
          <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200/80">
            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-2">
                <span className="text-base">🇷🇼</span>
                <div>
                  <div className="text-xs font-bold text-emerald-950">Verified Made in Rwanda</div>
                  <div className="text-[10px] text-emerald-700">Official RDB certification</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={onlyVerified}
                onChange={e => setOnlyVerified(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 accent-emerald-600"
              />
            </label>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={e => {
                setSelectedCategory(e.target.value);
                setSelectedCategoryFilter(e.target.value);
              }}
              className="w-full p-2.5 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 font-medium"
            >
              <option value="all">All Categories ({products.length})</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* District Filter */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
              District / Location
            </label>
            <select
              value={selectedDistrict}
              onChange={e => {
                setSelectedDistrict(e.target.value);
                setSelectedDistrictFilter(e.target.value);
              }}
              className="w-full p-2.5 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 font-medium"
            >
              <option value="all">All Districts</option>
              {districts.map(d => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Brand Filter */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
              Brand / Manufacturer
            </label>
            <select
              value={selectedBrand}
              onChange={e => setSelectedBrand(e.target.value)}
              className="w-full p-2.5 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 font-medium"
            >
              <option value="all">All Brands ({brands.length})</option>
              {brands.map(b => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Availability */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
              Availability
            </label>
            <div className="space-y-1.5 text-xs font-medium text-slate-700">
              {[
                { id: 'all', label: 'All Items' },
                { id: 'in_stock', label: 'In Stock' },
                { id: 'made_to_order', label: 'Made to Order' },
                { id: 'pre_order', label: 'Pre-Order' }
              ].map(opt => (
                <label key={opt.id} className="flex items-center gap-2 cursor-pointer hover:text-emerald-800">
                  <input
                    type="radio"
                    name="avail"
                    checked={selectedAvailability === opt.id}
                    onChange={() => setSelectedAvailability(opt.id)}
                    className="text-emerald-600 accent-emerald-600"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Max Price Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
              <span>Max Price</span>
              <span className="text-emerald-800 font-extrabold">{formatPrice(maxPrice)}</span>
            </div>
            <input
              type="range"
              min={1000}
              max={30000000}
              step={10000}
              value={maxPrice}
              onChange={e => setMaxPrice(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>{formatPrice(1000)}</span>
              <span>{formatPrice(30000000)}</span>
            </div>
          </div>
        </div>

        {/* Products Grid Content Area */}
        <div className="lg:col-span-9 space-y-6">
          {/* Top Filter Bar: Search + Sort + Mobile Filter Trigger */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Search input in products view */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={e => {
                  setSearch(e.target.value);
                  setGlobalSearchQuery(e.target.value);
                }}
                placeholder="Search products, brands, model, or description..."
                className="w-full pl-10 pr-10 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
              />
              {search && (
                <button
                  onClick={() => {
                    setSearch('');
                    setGlobalSearchQuery('');
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Mobile Filter Button */}
              <button
                onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
                className="lg:hidden px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 shrink-0"
              >
                <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
                <span>Filters {hasActiveFilters && '●'}</span>
              </button>

              {/* Sort By Dropdown */}
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-xs font-semibold text-slate-500 hidden sm:inline">Sort:</span>
                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value as any)}
                  className="px-3 py-2 text-xs font-bold rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="featured">Featured First</option>
                  <option value="popular">Most Popular</option>
                  <option value="newest">Recently Added</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Mobile Filter Drawer */}
          {mobileFilterOpen && (
            <div className="lg:hidden p-5 bg-white rounded-2xl border border-emerald-200 shadow-xl space-y-4 animate-fade-in">
              <div className="flex items-center justify-between border-b pb-2">
                <h3 className="font-bold text-sm text-slate-900">Filter Products</h3>
                <button onClick={() => setMobileFilterOpen(false)} className="text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Verified Toggle */}
              <label className="flex items-center justify-between p-2.5 bg-emerald-50 rounded-xl">
                <span className="text-xs font-bold text-emerald-950">✓ Verified Made in Rwanda Only</span>
                <input
                  type="checkbox"
                  checked={onlyVerified}
                  onChange={e => setOnlyVerified(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded"
                />
              </label>

              {/* Category */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Category</label>
                <select
                  value={selectedCategory}
                  onChange={e => setSelectedCategory(e.target.value)}
                  className="w-full p-2 text-xs rounded-lg border border-slate-300"
                >
                  <option value="all">All Categories</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* District */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">District</label>
                <select
                  value={selectedDistrict}
                  onChange={e => setSelectedDistrict(e.target.value)}
                  className="w-full p-2 text-xs rounded-lg border border-slate-300"
                >
                  <option value="all">All Districts</option>
                  {districts.map(d => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleResetFilters}
                  className="flex-1 py-2 text-xs font-bold text-slate-700 bg-slate-100 rounded-xl"
                >
                  Reset
                </button>
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="flex-1 py-2 text-xs font-bold text-white bg-emerald-700 rounded-xl"
                >
                  Apply ({filteredProducts.length})
                </button>
              </div>
            </div>
          )}

          {/* Products List Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-slate-100 rounded-2xl h-80 animate-pulse" />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-4">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">No matching Rwandan products found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                We couldn’t find any products matching your current search or filter combination.
              </p>
              <button
                onClick={handleResetFilters}
                className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs transition-colors shadow-sm"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
