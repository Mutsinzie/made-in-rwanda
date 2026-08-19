import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { BusinessCard } from '../components/BusinessCard';
import { Business, Product } from '../types';
import { api } from '../services/api';
import { handleImageError } from '../utils/imageUtils';
import {
  Search,
  Building2,
  MapPin,
  Filter,
  CheckCircle,
  Phone,
  Mail,
  Globe,
  Star,
  Package,
  X,
  MessageSquare
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';

export const BusinessesPage: React.FC = () => {
  const { t, openContactModal } = useApp();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter state
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDistrict, setSelectedDistrict] = useState('all');
  const [onlyVerified, setOnlyVerified] = useState(false);

  // Selected Business for Detail Drawer/Modal
  const [activeBusiness, setActiveBusiness] = useState<Business | null>(null);
  const [businessProducts, setBusinessProducts] = useState<Product[]>([]);
  const [loadingBizProducts, setLoadingBizProducts] = useState(false);

  useEffect(() => {
    const fetchBiz = async () => {
      try {
        setLoading(true);
        const res = await api.getBusinesses();
        setBusinesses(res.businesses || []);
      } catch (err) {
        console.error('Failed to load businesses', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBiz();
  }, []);

  const handleSelectBusiness = async (biz: Business) => {
    setActiveBusiness(biz);
    try {
      setLoadingBizProducts(true);
      const res = await api.getBusinessById(biz.id);
      setBusinessProducts(res.products || []);
    } catch (err) {
      console.error('Failed to load business details', err);
    } finally {
      setLoadingBizProducts(false);
    }
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    businesses.forEach(b => {
      if (b.category) set.add(b.category);
    });
    return Array.from(set).sort();
  }, [businesses]);

  const districts = useMemo(() => {
    const set = new Set<string>();
    businesses.forEach(b => {
      if (b.district) set.add(b.district);
    });
    return Array.from(set).sort();
  }, [businesses]);

  const filteredBusinesses = useMemo(() => {
    return businesses.filter(b => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = b.name.toLowerCase().includes(q);
        const matchDesc = b.description.toLowerCase().includes(q);
        const matchCat = b.category.toLowerCase().includes(q);
        const matchLoc = (b.district + ' ' + b.location).toLowerCase().includes(q);
        if (!matchName && !matchDesc && !matchCat && !matchLoc) return false;
      }
      if (selectedCategory !== 'all' && b.category !== selectedCategory) return false;
      if (selectedDistrict !== 'all' && b.district !== selectedDistrict) return false;
      if (onlyVerified && !b.verified) return false;
      return true;
    });
  }, [businesses, search, selectedCategory, selectedDistrict, onlyVerified]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white rounded-3xl p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-2">
            <span>🇷🇼 Business Directory</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Discover Rwandan Businesses & Brands
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-xl">
            Connect directly with verified local manufacturers, cooperatives, creative studios, and technology producers across Rwanda.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20 text-right">
          <div className="text-xl font-black text-emerald-400">{filteredBusinesses.length}</div>
          <div className="text-[10px] text-slate-300 uppercase font-semibold">Registered Enterprises</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
        {/* Search */}
        <div className="lg:col-span-4 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search business name, category, or location..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 text-slate-900"
          />
        </div>

        {/* Category */}
        <div className="lg:col-span-3">
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-800 font-medium"
          >
            <option value="all">All Sectors & Categories</option>
            {categories.map(c => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* District */}
        <div className="lg:col-span-3">
          <select
            value={selectedDistrict}
            onChange={e => setSelectedDistrict(e.target.value)}
            className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-800 font-medium"
          >
            <option value="all">All Districts ({districts.length})</option>
            {districts.map(d => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {/* Verified Only Check */}
        <div className="lg:col-span-2 flex items-center justify-end">
          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
            <input
              type="checkbox"
              checked={onlyVerified}
              onChange={e => setOnlyVerified(e.target.checked)}
              className="accent-emerald-600 rounded"
            />
            <span>✓ Verified Only</span>
          </label>
        </div>
      </div>

      {/* Businesses Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="bg-slate-100 rounded-2xl h-64 animate-pulse" />
          ))}
        </div>
      ) : filteredBusinesses.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
          <Building2 className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No businesses found matching filters</h3>
          <button
            onClick={() => {
              setSearch('');
              setSelectedCategory('all');
              setSelectedDistrict('all');
              setOnlyVerified(false);
            }}
            className="px-4 py-2 bg-emerald-700 text-white rounded-xl text-xs font-bold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBusinesses.map(biz => (
            <BusinessCard key={biz.id} business={biz} onSelect={handleSelectBusiness} />
          ))}
        </div>
      )}

      {/* Active Business Profile Modal / Drawer */}
      {activeBusiness && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            {/* Business Cover & Header */}
            <div className="h-44 bg-slate-900 relative overflow-hidden shrink-0">
              <img
                src={activeBusiness.coverImage || 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=80'}
                alt={activeBusiness.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                onError={e => handleImageError(e, activeBusiness.category)}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />

              <button
                onClick={() => setActiveBusiness(null)}
                className="absolute top-4 right-4 p-2 bg-slate-950/60 hover:bg-slate-950 text-white rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between text-white">
                <div className="flex items-center gap-3">
                  <img
                    src={activeBusiness.logo}
                    alt={activeBusiness.name}
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-white bg-white shadow-md"
                    referrerPolicy="no-referrer"
                    onError={e => handleImageError(e, 'logo')}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-black">{activeBusiness.name}</h2>
                      {activeBusiness.verified && (
                        <span className="text-[10px] bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 px-2 py-0.5 rounded-full font-bold">
                          ✓ Verified Made in Rwanda
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5">{activeBusiness.category} • {activeBusiness.district}, Rwanda</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Business Body Content */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* About & Stats */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  About the Enterprise
                </h3>
                <p className="text-xs text-slate-700 leading-relaxed">{activeBusiness.description}</p>
              </div>

              {/* Contact and Direct Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <div className="text-[10px] text-slate-400 font-bold">Phone</div>
                    <div className="font-semibold">{activeBusiness.phone}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-slate-700">
                  <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <div className="text-[10px] text-slate-400 font-bold">Email</div>
                    <div className="font-semibold truncate max-w-[150px]">{activeBusiness.email}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-slate-700">
                  <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <div className="text-[10px] text-slate-400 font-bold">Location</div>
                    <div className="font-semibold">{activeBusiness.location}</div>
                  </div>
                </div>
              </div>

              {/* Products by this Business */}
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center justify-between">
                  <span>Products by {activeBusiness.name} ({businessProducts.length})</span>
                </h3>

                {loadingBizProducts ? (
                  <div className="p-6 text-center text-xs text-slate-400">Loading products...</div>
                ) : businessProducts.length === 0 ? (
                  <div className="p-4 bg-slate-50 text-xs text-slate-500 rounded-xl text-center">
                    No active product listings currently published.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {businessProducts.map(prod => (
                      <ProductCard key={prod.id} product={prod} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
