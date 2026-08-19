import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Language } from '../translations';
import { AuthModal } from './AuthModal';
import { handleImageError } from '../utils/imageUtils';
import { RwandaMapLogo } from './RwandaMapLogo';
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
  Globe,
  Coins,
  ShieldAlert,
  ChevronDown,
  Sparkles,
  Building2,
  Package,
  Layers,
  Info,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setCurrentView }) => {
  const {
    currentUser,
    language,
    setLanguage,
    t,
    currency,
    setCurrency,
    favorites,
    orders,
    unreadNotificationCount,
    globalSearchQuery,
    setGlobalSearchQuery
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);

  const navItems = [
    { id: 'home', label: t('home'), icon: Sparkles },
    { id: 'products', label: t('products'), icon: Package },
    { id: 'categories', label: t('categories'), icon: Layers },
    { id: 'businesses', label: t('businesses'), icon: Building2 },
    { id: 'about', label: t('whyMadeInRwanda'), icon: Info }
  ];

  const handleNavClick = (viewId: string) => {
    setCurrentView(viewId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentView !== 'products') {
      setCurrentView('products');
    }
  };

  const isAdmin = currentUser?.role === 'super_admin' || currentUser?.role === 'admin';

  return (
    <>
      {/* Top Notification / Banner Bar */}
      <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              🇷🇼 OFFICIAL PLATFORM
            </span>
            <span className="hidden sm:inline text-slate-300">
              Promoting Rwandan Excellence, Innovation & Manufacturing
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {/* Language Switcher */}
            <div className="relative">
              <button
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors text-xs py-0.5 px-1.5 rounded hover:bg-slate-800"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-semibold uppercase">{language}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-1 w-36 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 text-slate-800">
                  <button
                    onClick={() => {
                      setLanguage('en');
                      setLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-slate-50 ${
                      language === 'en' ? 'font-bold text-emerald-700 bg-emerald-50/50' : ''
                    }`}
                  >
                    <span>🇬🇧 English</span>
                    {language === 'en' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                  </button>
                  <button
                    onClick={() => {
                      setLanguage('rw');
                      setLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-slate-50 ${
                      language === 'rw' ? 'font-bold text-emerald-700 bg-emerald-50/50' : ''
                    }`}
                  >
                    <span>🇷🇼 Kinyarwanda</span>
                    {language === 'rw' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                  </button>
                  <button
                    onClick={() => {
                      setLanguage('fr');
                      setLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-slate-50 ${
                      language === 'fr' ? 'font-bold text-emerald-700 bg-emerald-50/50' : ''
                    }`}
                  >
                    <span>🇫🇷 Français</span>
                    {language === 'fr' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                  </button>
                </div>
              )}
            </div>

            {/* Currency Switcher */}
            <div className="relative">
              <button
                onClick={() => setCurrencyDropdownOpen(!currencyDropdownOpen)}
                className="flex items-center gap-1 text-slate-300 hover:text-white transition-colors text-xs py-0.5 px-1.5 rounded hover:bg-slate-800"
              >
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-semibold">{currency}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {currencyDropdownOpen && (
                <div className="absolute right-0 mt-1 w-32 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 text-slate-800">
                  <button
                    onClick={() => {
                      setCurrency('RWF');
                      setCurrencyDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-slate-50 ${
                      currency === 'RWF' ? 'font-bold text-emerald-700 bg-emerald-50/50' : ''
                    }`}
                  >
                    <span>Frw (RWF)</span>
                    {currency === 'RWF' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                  </button>
                  <button
                    onClick={() => {
                      setCurrency('USD');
                      setCurrencyDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-slate-50 ${
                      currency === 'USD' ? 'font-bold text-emerald-700 bg-emerald-50/50' : ''
                    }`}
                  >
                    <span>$ (USD)</span>
                    {currency === 'USD' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                  </button>
                </div>
              )}
            </div>

            {/* Persona Switch Button */}
            <button
              onClick={() => setAuthModalOpen(true)}
              className="flex items-center gap-1.5 bg-emerald-600/90 hover:bg-emerald-600 text-white px-2.5 py-0.5 rounded-full text-xs font-semibold transition-all shadow-sm"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
              <span>Role: {currentUser?.role === 'super_admin' ? 'Super Admin' : currentUser?.role === 'admin' ? 'Admin' : currentUser?.role === 'business_owner' ? 'Business' : 'Customer'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-4">
            {/* Brand Logo & Tagline */}
            <div
              onClick={() => handleNavClick('home')}
              className="flex items-center gap-3 cursor-pointer group shrink-0"
            >
              <RwandaMapLogo size="md" showText={true} />
            </div>

            {/* Global Search Bar (Desktop) */}
            <form
              onSubmit={handleSearchSubmit}
              className="hidden lg:flex flex-1 max-w-md mx-4 relative"
            >
              <div className="relative w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={globalSearchQuery}
                  onChange={e => setGlobalSearchQuery(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-full pl-10 pr-10 py-2.5 rounded-full border border-slate-300 bg-slate-50 hover:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 text-slate-900 transition-all placeholder:text-slate-400 shadow-inner"
                />
                {globalSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setGlobalSearchQuery('')}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </form>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map(item => {
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                      isActive
                        ? 'text-emerald-800 bg-emerald-50 border border-emerald-200/60 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}

              {/* Admin Dashboard Pill */}
              {isAdmin && (
                <button
                  onClick={() => handleNavClick('admin')}
                  className={`ml-1 px-3 py-2 rounded-lg text-sm font-bold flex items-center gap-1.5 transition-all ${
                    currentView === 'admin'
                      ? 'bg-slate-900 text-white shadow-md'
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-300'
                  }`}
                >
                  <ShieldAlert className="w-4 h-4 text-emerald-500" />
                  <span>Admin</span>
                  {unreadNotificationCount > 0 && (
                    <span className="w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white animate-pulse" />
                  )}
                </button>
              )}
            </nav>

            {/* Right Action Icons */}
            <div className="flex items-center gap-2">
              {/* Favorites Icon */}
              <button
                onClick={() => handleNavClick('favorites')}
                title="Saved Favorites"
                className={`p-2.5 rounded-full relative transition-all ${
                  currentView === 'favorites'
                    ? 'bg-rose-50 text-rose-600 ring-2 ring-rose-200'
                    : 'text-slate-600 hover:text-rose-600 hover:bg-slate-100'
                }`}
              >
                <Heart className="w-5 h-5" />
                {favorites.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-600 text-white text-[11px] font-bold rounded-full flex items-center justify-center shadow-xs">
                    {favorites.length}
                  </span>
                )}
              </button>

              {/* Orders History Icon */}
              <button
                onClick={() => handleNavClick('orders')}
                title="Orders & Requests"
                className={`p-2.5 rounded-full relative transition-all ${
                  currentView === 'orders'
                    ? 'bg-emerald-50 text-emerald-700 ring-2 ring-emerald-200'
                    : 'text-slate-600 hover:text-emerald-700 hover:bg-slate-100'
                }`}
              >
                <ShoppingBag className="w-5 h-5" />
                {orders.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-600 text-white text-[11px] font-bold rounded-full flex items-center justify-center shadow-xs">
                    {orders.length}
                  </span>
                )}
              </button>

              {/* User Profile Avatar / Switcher */}
              <button
                onClick={() => setAuthModalOpen(true)}
                className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-full border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all group"
              >
                <img
                  src={currentUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80'}
                  alt={currentUser?.name}
                  className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-300"
                  referrerPolicy="no-referrer"
                  onError={e => handleImageError(e, 'avatar')}
                />
                <span className="text-xs font-bold text-slate-800 max-w-[90px] truncate hidden xl:inline">
                  {currentUser?.name?.split(' ')[0]}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 mr-1" />
              </button>

              {/* Mobile Menu Toggle Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="lg:hidden px-4 pb-3 pt-1 border-t border-slate-100">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={globalSearchQuery}
              onChange={e => setGlobalSearchQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full pl-10 pr-8 py-2 rounded-full border border-slate-300 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 text-slate-900"
            />
          </form>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-xl animate-fade-in">
            {navItems.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    currentView === item.id
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4 text-emerald-600" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {isAdmin && (
              <button
                onClick={() => handleNavClick('admin')}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                  currentView === 'admin'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-900 hover:bg-slate-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <ShieldAlert className="w-4 h-4 text-emerald-500" />
                  <span>Admin Dashboard</span>
                </div>
                {unreadNotificationCount > 0 && (
                  <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {unreadNotificationCount}
                  </span>
                )}
              </button>
            )}

            <div className="pt-2 border-t border-slate-200 grid grid-cols-2 gap-2">
              <button
                onClick={() => handleNavClick('favorites')}
                className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <Heart className="w-4 h-4 text-rose-500" />
                <span>Favorites ({favorites.length})</span>
              </button>

              <button
                onClick={() => handleNavClick('orders')}
                className="flex items-center justify-center gap-2 p-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <ShoppingBag className="w-4 h-4 text-emerald-600" />
                <span>Orders ({orders.length})</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Auth / Role Switcher Modal */}
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </>
  );
};
