import React from 'react';
import { Business } from '../types';
import { useApp } from '../context/AppContext';
import { handleImageError } from '../utils/imageUtils';
import { MapPin, Phone, Star, ShieldCheck, ArrowRight, Building2, Globe } from 'lucide-react';

interface BusinessCardProps {
  business: Business;
  onSelect?: (business: Business) => void;
}

export const BusinessCard: React.FC<BusinessCardProps> = ({ business, onSelect }) => {
  const { t } = useApp();

  return (
    <div className="group bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-xl hover:border-emerald-300 transition-all duration-300 flex flex-col overflow-hidden">
      {/* Cover Image Banner */}
      <div className="h-32 bg-slate-200 relative overflow-hidden">
        <img
          src={business.coverImage || 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=80'}
          alt={business.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
          onError={e => handleImageError(e, business.category)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent" />

        {business.verified && (
          <div className="absolute top-3 right-3 bg-emerald-950/80 backdrop-blur-md text-emerald-300 text-[10px] font-bold py-0.5 px-2 rounded-full border border-emerald-400/40 flex items-center gap-1 shadow-sm">
            <span>✓ Verified Made in Rwanda</span>
          </div>
        )}

        <div className="absolute bottom-2 left-4 text-white text-[11px] font-semibold flex items-center gap-1">
          <MapPin className="w-3 h-3 text-emerald-400" />
          <span>{business.district || business.location}, Rwanda</span>
        </div>
      </div>

      {/* Profile Info */}
      <div className="p-5 pt-0 flex-1 flex flex-col justify-between relative">
        {/* Floating Logo */}
        <div className="-mt-7 mb-3 flex items-end justify-between">
          <img
            src={business.logo || 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=300&q=80'}
            alt={business.name}
            className="w-14 h-14 rounded-2xl object-cover border-3 border-white shadow-md bg-white shrink-0"
            referrerPolicy="no-referrer"
            onError={e => handleImageError(e, 'logo')}
          />

          <div className="flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-lg text-xs font-bold">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />
            <span>{business.rating}</span>
            <span className="text-[10px] text-amber-600 font-normal">({business.reviewsCount})</span>
          </div>
        </div>

        {/* Name & Tagline */}
        <div>
          <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-tight">
            {business.category}
          </span>
          <h3 className="font-bold text-slate-900 text-lg group-hover:text-emerald-700 transition-colors leading-tight mt-0.5">
            {business.name}
          </h3>
          <p className="text-xs text-slate-500 line-clamp-2 mt-1.5 leading-relaxed">
            {business.tagline || business.description}
          </p>
        </div>

        {/* Footer info & button */}
        <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="text-xs text-slate-500 flex items-center gap-1">
            <Phone className="w-3 h-3 text-slate-400" />
            <span className="truncate max-w-[130px]">{business.phone}</span>
          </div>

          <button
            onClick={() => onSelect && onSelect(business)}
            className="px-3.5 py-1.5 bg-slate-900 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1 shadow-sm"
          >
            <span>{t('viewBusiness')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
