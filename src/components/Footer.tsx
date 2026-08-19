import React from 'react';
import { useApp } from '../context/AppContext';
import { RwandaMapLogo } from './RwandaMapLogo';
import { Sparkles, MapPin, Phone, Mail, Globe, Heart, ShieldCheck } from 'lucide-react';

interface FooterProps {
  setCurrentView: (view: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ setCurrentView }) => {
  const { siteSettings, t } = useApp();

  const handleNav = (v: string) => {
    setCurrentView(v);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 mt-20">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 py-10 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="space-y-1 max-w-xl">
            <div className="flex items-center justify-center md:justify-start gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
              <span>🇷🇼 National Pride & Enterprise</span>
            </div>
            <h3 className="text-2xl font-black text-white">
              Discover Rwanda’s Best Products & Manufacturers
            </h3>
            <p className="text-sm text-slate-400">
              Connecting customers across Rwanda and the world with authentic, locally made goods.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => handleNav('products')}
              className="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-emerald-950/40"
            >
              Explore All Products
            </button>
            <button
              onClick={() => handleNav('businesses')}
              className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-sm border border-slate-700 transition-colors"
            >
              Discover Rwandan Businesses
            </button>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Column 1: Brand & Mission */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => handleNav('home')}>
              <RwandaMapLogo size="sm" />
              <div>
                <h4 className="text-lg font-black text-white tracking-tight">
                  MADE IN <span className="text-emerald-400">RWANDA</span>
                </h4>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider">
                  Official Discovery & Marketplace Platform
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              The premier digital destination dedicated to showcasing authentic Rwandan innovation, handcrafted heritage, high-altitude coffee, electric mobility, tailored fashion, and local manufacturing.
            </p>

            <div className="flex items-center gap-3 text-xs text-slate-400">
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Kigali Heights 4th Floor, KG 7 Ave, Kigali, Rwanda</span>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400">
              <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{siteSettings?.contactPhone || '+250 788 123 456'}</span>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400">
              <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{siteSettings?.contactEmail || 'contact@madeinrwanda.rw'}</span>
            </div>
          </div>

          {/* Column 2: Explore */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">
              Explore
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <button onClick={() => handleNav('products')} className="hover:text-emerald-400 transition-colors">
                  All Rwandan Products
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('categories')} className="hover:text-emerald-400 transition-colors">
                  Product Categories
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('businesses')} className="hover:text-emerald-400 transition-colors">
                  Rwandan Businesses
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('products')} className="hover:text-emerald-400 transition-colors">
                  Verified Local Brands
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('about')} className="hover:text-emerald-400 transition-colors">
                  Why Made in Rwanda?
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Categories */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">
              Top Sectors
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <button onClick={() => handleNav('products')} className="hover:text-emerald-400 transition-colors">
                  Fashion & Rwandan Clothing
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('products')} className="hover:text-emerald-400 transition-colors">
                  Specialty Coffee & Tea
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('products')} className="hover:text-emerald-400 transition-colors">
                  Vehicles & Electric Motos
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('products')} className="hover:text-emerald-400 transition-colors">
                  Agaseke & Traditional Crafts
                </button>
              </li>
              <li>
                <button onClick={() => handleNav('products')} className="hover:text-emerald-400 transition-colors">
                  Botanical Beauty & Oils
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Follow & Social */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">
              Connect With Us
            </h4>
            <p className="text-xs text-slate-400 mb-4">
              Follow our community celebrating Rwandan craftsmanship:
            </p>
            <div className="flex flex-col gap-2 text-xs">
              <a
                href={siteSettings?.socials.instagram || 'https://instagram.com'}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-emerald-400 border border-slate-800 transition-colors"
              >
                <span>📸 Instagram</span>
              </a>
              <a
                href={siteSettings?.socials.x || 'https://x.com'}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-emerald-400 border border-slate-800 transition-colors"
              >
                <span>✖️ X (Twitter)</span>
              </a>
              <a
                href={siteSettings?.socials.facebook || 'https://facebook.com'}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-emerald-400 border border-slate-800 transition-colors"
              >
                <span>📘 Facebook</span>
              </a>
              <a
                href={siteSettings?.socials.tiktok || 'https://tiktok.com'}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-emerald-400 border border-slate-800 transition-colors"
              >
                <span>🎵 TikTok</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 mt-12 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} MADE IN RWANDA Marketplace. All rights reserved.
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => handleNav('about')} className="hover:underline">
              About Platform
            </button>
            <span>•</span>
            <button onClick={() => handleNav('about')} className="hover:underline">
              Verification Standards
            </button>
            <span>•</span>
            <button onClick={() => handleNav('about')} className="hover:underline">
              Terms & Privacy
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
