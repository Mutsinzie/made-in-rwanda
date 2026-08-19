import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Award,
  ShieldCheck,
  TrendingUp,
  Globe,
  CheckCircle2,
  Heart,
  Users,
  Sparkles,
  Building2,
  Phone,
  Mail,
  MapPin,
  ArrowRight
} from 'lucide-react';

interface AboutPageProps {
  setCurrentView: (view: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ setCurrentView }) => {
  const { siteSettings, t } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12 animate-fade-in">
      {/* Hero */}
      <div className="bg-gradient-to-br from-slate-950 via-emerald-950 to-slate-900 text-white rounded-3xl p-8 sm:p-14 shadow-2xl relative overflow-hidden text-center max-w-5xl mx-auto">
        <div className="inline-flex items-center gap-2 bg-emerald-900/60 border border-emerald-500/40 px-4 py-1.5 rounded-full text-xs font-bold text-emerald-300 mb-6">
          <span>🇷🇼 NATIONAL PRIDE & ENTERPRISE</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
          Why "Made in Rwanda"?
        </h1>

        <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
          The <strong>Made in Rwanda</strong> initiative is a national economic strategy and movement aimed at boosting local manufacturing, elevating quality standards, promoting innovation, and celebrating homegrown entrepreneurship across the globe.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
          <button
            onClick={() => setCurrentView('products')}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-all shadow-md flex items-center gap-2"
          >
            <span>Explore All Products</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => setCurrentView('businesses')}
            className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-xs border border-white/20 transition-all"
          >
            Discover Rwandan Brands
          </button>
        </div>
      </div>

      {/* 3 Core Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-black text-lg border border-emerald-200">
            01
          </div>
          <h3 className="text-lg font-bold text-slate-900">Economic Transformation</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            By choosing locally assembled vehicles, roasted specialty coffee, textiles, and technology, Rwandans and international buyers directly stimulate employment, increase foreign exchange resilience, and expand national industrial capacity.
          </p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-700 flex items-center justify-center font-black text-lg border border-sky-200">
            02
          </div>
          <h3 className="text-lg font-bold text-slate-900">Authentic Rwandan Quality</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Every product tagged with our <strong>Verified Made in Rwanda</strong> certification meets stringent origin and quality benchmarks verified through the Rwanda Development Board (RDB) and Rwanda Standards Board (RSB).
          </p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-black text-lg border border-amber-200">
            03
          </div>
          <h3 className="text-lg font-bold text-slate-900">Empowering Local Artisans</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            From women-led weaving cooperatives in Ruhango and Musanze to precision electric motorbike engineers in Kigali, this platform connects creators directly with consumers, cutting out exploitative middlemen.
          </p>
        </div>
      </div>

      {/* Verification Framework */}
      <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>Verification Standard</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black">
            How Products Earn the Verified Badge
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Not everything sold in Rwanda qualifies for the official mark. To earn the green <strong>"✓ Verified Made in Rwanda"</strong> badge:
          </p>
          <ul className="space-y-2 text-xs text-slate-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>Substantial Local Value Add:</strong> At least 30% local value addition or transformation completed within Rwanda.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>Compliance & Registration:</strong> Registered with RDB (Rwanda Development Board) and compliant with tax regulations.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>Quality Assurance:</strong> Certified by RSB (Rwanda Standards Board) where national standards exist.</span>
            </li>
          </ul>
        </div>

        <div className="bg-slate-800/80 p-6 rounded-2xl border border-slate-700 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 flex items-center justify-center font-bold text-lg">
              🇷🇼
            </div>
            <div>
              <div className="font-bold text-sm text-white">Made in Rwanda Certification</div>
              <div className="text-[11px] text-slate-400">National Standard of Excellence</div>
            </div>
          </div>
          <div className="text-xs text-slate-300 leading-relaxed">
            Are you a registered Rwandan producer or manufacturer looking to list your products? You can register directly through our platform and request official verification.
          </div>
        </div>
      </div>
    </div>
  );
};
