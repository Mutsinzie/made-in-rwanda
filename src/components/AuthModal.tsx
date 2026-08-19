import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { handleImageError } from '../utils/imageUtils';
import { X, ShieldCheck, User, Building2, Lock, Mail, Phone, MapPin, CheckCircle, ArrowRight } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { allUsers, currentUser, switchUserRole, login, register, t, showToast } = useApp();
  const [tab, setTab] = useState<'switch' | 'login' | 'register'>('switch');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('Kigali');
  const [role, setRole] = useState<UserRole>('customer');
  const [businessName, setBusinessName] = useState('');
  const [businessCategory, setBusinessCategory] = useState('Fashion & Clothing');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await login(email);
      onClose();
    } catch {
      // Handled in context
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      showToast('Please fill in your name and email', 'warning');
      return;
    }
    setLoading(true);
    try {
      await register({
        name,
        email,
        phone,
        location,
        role,
        businessName: role === 'business_owner' ? businessName : undefined,
        businessCategory: role === 'business_owner' ? businessCategory : undefined
      });
      onClose();
    } catch {
      // Handled in context
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-emerald-100 hover:text-white p-1 rounded-lg bg-emerald-900/40 hover:bg-emerald-900/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl">🇷🇼</span>
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
              Made in Rwanda Marketplace
            </span>
          </div>
          <h2 className="text-2xl font-bold">Account & Persona Switcher</h2>
          <p className="text-sm text-emerald-100 mt-1">
            Explore the platform as an Administrator, Business Owner, or Customer.
          </p>

          {/* Tab buttons */}
          <div className="flex bg-emerald-950/40 p-1 rounded-xl mt-4 text-xs font-semibold">
            <button
              onClick={() => setTab('switch')}
              className={`flex-1 py-2 rounded-lg transition-all ${
                tab === 'switch'
                  ? 'bg-white text-emerald-900 shadow font-bold'
                  : 'text-emerald-100 hover:text-white'
              }`}
            >
              Demo Personas (Instant)
            </button>
            <button
              onClick={() => setTab('login')}
              className={`flex-1 py-2 rounded-lg transition-all ${
                tab === 'login'
                  ? 'bg-white text-emerald-900 shadow font-bold'
                  : 'text-emerald-100 hover:text-white'
              }`}
            >
              Email Login
            </button>
            <button
              onClick={() => setTab('register')}
              className={`flex-1 py-2 rounded-lg transition-all ${
                tab === 'register'
                  ? 'bg-white text-emerald-900 shadow font-bold'
                  : 'text-emerald-100 hover:text-white'
              }`}
            >
              Register New
            </button>
          </div>
        </div>

        {/* Tab Body */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {tab === 'switch' && (
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Select an active persona to experience full capabilities:
              </div>

              <div className="grid gap-2.5">
                {allUsers.map(user => {
                  const isCurrent = currentUser?.id === user.id;
                  const getRoleBadge = (r: UserRole) => {
                    switch (r) {
                      case 'super_admin':
                        return { label: 'Super Admin', color: 'bg-purple-100 text-purple-800 border-purple-300' };
                      case 'admin':
                        return { label: 'Admin', color: 'bg-blue-100 text-blue-800 border-blue-300' };
                      case 'business_owner':
                        return { label: 'Business Owner', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
                      default:
                        return { label: 'Customer', color: 'bg-amber-100 text-amber-800 border-amber-300' };
                    }
                  };
                  const badge = getRoleBadge(user.role);

                  return (
                    <button
                      key={user.id}
                      onClick={async () => {
                        await switchUserRole(user.id);
                        onClose();
                      }}
                      className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all ${
                        isCurrent
                          ? 'border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/20'
                          : 'border-slate-200 hover:border-emerald-300 hover:bg-slate-50'
                      }`}
                    >
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-11 h-11 rounded-full object-cover border border-slate-200 shadow-sm"
                        referrerPolicy="no-referrer"
                        onError={e => handleImageError(e, 'avatar')}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 truncate text-sm">{user.name}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.color}`}>
                            {badge.label}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 truncate">{user.email} • {user.location}</div>
                      </div>
                      {isCurrent ? (
                        <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                      ) : (
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="e.g. admin@madeinrwanda.rw"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900"
                  />
                </div>
              </div>

              <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-200">
                💡 Tip: Use any existing account email (e.g. <strong>admin@madeinrwanda.rw</strong>, <strong>moses@moshions.rw</strong>, or <strong>eric.customer@gmail.com</strong>) or enter a new one to sign up on the fly.
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-sm transition-colors shadow-md shadow-emerald-900/10 flex items-center justify-center gap-2"
              >
                {loading ? 'Logging in...' : 'Sign In to Account'}
              </button>
            </form>
          )}

          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Ange Mukamana"
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="ange@example.rw"
                    required
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+250 788 123 456"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Location / District
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="e.g. Kigali (Gasabo) or Musanze"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Account Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('customer')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      role === 'customer'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" /> Customer / Buyer
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('business_owner')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      role === 'business_owner'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" /> Business / Seller
                  </button>
                </div>
              </div>

              {role === 'business_owner' && (
                <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-2.5 animate-fade-in">
                  <div>
                    <label className="block text-[11px] font-bold text-emerald-900 uppercase">
                      Rwandan Business / Brand Name
                    </label>
                    <input
                      type="text"
                      value={businessName}
                      onChange={e => setBusinessName(e.target.value)}
                      placeholder="e.g. Inziza Organics Ltd"
                      required
                      className="w-full px-3 py-1.5 mt-0.5 rounded-lg border border-emerald-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-emerald-900 uppercase">
                      Primary Category
                    </label>
                    <select
                      value={businessCategory}
                      onChange={e => setBusinessCategory(e.target.value)}
                      className="w-full px-3 py-1.5 mt-0.5 rounded-lg border border-emerald-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white text-slate-800"
                    >
                      <option value="Fashion & Clothing">Fashion & Clothing</option>
                      <option value="Food & Beverages">Food & Beverages</option>
                      <option value="Cars & Vehicles">Cars & Vehicles</option>
                      <option value="Electronics & Technology">Electronics & Technology</option>
                      <option value="Beauty & Cosmetics">Beauty & Cosmetics</option>
                      <option value="Furniture & Home Decor">Furniture & Home Decor</option>
                      <option value="Art & Handcrafts">Art & Handcrafts</option>
                      <option value="Agriculture & Produce">Agriculture & Produce</option>
                      <option value="Construction & Materials">Construction & Materials</option>
                    </select>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-sm transition-colors shadow-md shadow-emerald-900/10 mt-2"
              >
                {loading ? 'Registering...' : 'Create Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
