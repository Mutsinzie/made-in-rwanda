import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { User, Product, Business, Order, AdminNotification, Category, SiteSettings } from '../types';
import { Language, translations } from '../translations';
import { api } from '../services/api';

export type Currency = 'RWF' | 'USD';

interface Toast {
  id: string;
  type: 'success' | 'info' | 'error' | 'warning';
  message: string;
}

interface AppContextType {
  // User & Auth
  currentUser: User | null;
  allUsers: User[];
  isLoadingUser: boolean;
  switchUserRole: (userId: string) => Promise<void>;
  login: (email: string) => Promise<void>;
  register: (data: Partial<User> & { businessName?: string; businessCategory?: string }) => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  
  // Multilingual & Currency
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations['en']) => string;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  formatPrice: (amountInRwf: number) => string;

  // Favorites & Orders
  favorites: Product[];
  favoriteIds: Set<string>;
  toggleFavorite: (product: Product) => Promise<void>;
  orders: Order[];
  refreshOrders: () => Promise<void>;

  // Global Categories & Settings
  categories: Category[];
  siteSettings: SiteSettings | null;
  refreshCategories: () => Promise<void>;

  // Notifications
  notifications: AdminNotification[];
  unreadNotificationCount: number;
  refreshNotifications: () => Promise<void>;

  // Modals & Navigation
  selectedProduct: Product | null;
  openProductDetails: (product: Product) => void;
  closeProductDetails: () => void;

  orderProduct: Product | null;
  openOrderModal: (product: Product) => void;
  closeOrderModal: () => void;

  contactProduct: Product | null;
  contactBusiness: Business | null;
  openContactModal: (product: Product, business?: Business) => void;
  closeContactModal: () => void;

  // Global Search State
  globalSearchQuery: string;
  setGlobalSearchQuery: (q: string) => void;
  selectedCategoryFilter: string;
  setSelectedCategoryFilter: (cat: string) => void;
  selectedDistrictFilter: string;
  setSelectedDistrictFilter: (dist: string) => void;

  // Toast System
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'info' | 'error' | 'warning') => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [isLoadingUser, setIsLoadingUser] = useState<boolean>(true);
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem('mir_lang') as Language) || 'en';
  });
  const [currency, setCurrencyState] = useState<Currency>(() => {
    return (localStorage.getItem('mir_currency') as Currency) || 'RWF';
  });

  const [favorites, setFavorites] = useState<Product[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);

  // Active Modals
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [orderProduct, setOrderProduct] = useState<Product | null>(null);
  const [contactProduct, setContactProduct] = useState<Product | null>(null);
  const [contactBusiness, setContactBusiness] = useState<Business | null>(null);

  // Search
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [selectedDistrictFilter, setSelectedDistrictFilter] = useState<string>('all');

  // Toasts
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: Toast['type'] = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Translations
  const t = useCallback((key: keyof typeof translations['en']): string => {
    const langDict = translations[language] || translations.en;
    return (langDict[key] || translations.en[key] || key) as string;
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('mir_lang', lang);
  };

  const setCurrency = (c: Currency) => {
    setCurrencyState(c);
    localStorage.setItem('mir_currency', c);
  };

  const formatPrice = useCallback((amountInRwf: number) => {
    if (currency === 'USD') {
      const inUsd = amountInRwf / 1350; // Current RWF/USD approx rate
      return `$${inUsd.toLocaleString(undefined, { minimumFractionDigits: inUsd < 10 ? 2 : 0, maximumFractionDigits: 2 })}`;
    }
    return `${amountInRwf.toLocaleString()} Frw`;
  }, [currency]);

  // Initial user load
  const loadUser = useCallback(async () => {
    try {
      setIsLoadingUser(true);
      const res = await api.getCurrentUser();
      setCurrentUser(res.user);
      setAllUsers(res.allUsers || []);
    } catch (err) {
      console.error('Failed to load user', err);
    } finally {
      setIsLoadingUser(false);
    }
  }, []);

  // Favorites load
  const refreshFavorites = useCallback(async () => {
    try {
      const res = await api.getFavorites();
      setFavorites(res.products || []);
      setFavoriteIds(new Set((res.products || []).map(p => p.id)));
    } catch (err) {
      console.error('Failed to load favorites', err);
    }
  }, []);

  // Orders load
  const refreshOrders = useCallback(async () => {
    try {
      const res = await api.getOrders({
        role: currentUser?.role,
        customerId: currentUser?.id
      });
      setOrders(res || []);
    } catch (err) {
      console.error('Failed to load orders', err);
    }
  }, [currentUser?.role, currentUser?.id]);

  // Categories load
  const refreshCategories = useCallback(async () => {
    try {
      const res = await api.getCategories();
      setCategories(res || []);
    } catch (err) {
      console.error('Failed to load categories', err);
    }
  }, []);

  // Notifications load
  const refreshNotifications = useCallback(async () => {
    try {
      const res = await api.getNotifications();
      setNotifications(res || []);
    } catch (err) {
      console.error('Failed to load notifications', err);
    }
  }, []);

  // Settings load
  const refreshSettings = useCallback(async () => {
    try {
      const res = await api.getSettings();
      setSiteSettings(res);
    } catch (err) {
      console.error('Failed to load settings', err);
    }
  }, []);

  useEffect(() => {
    loadUser();
    refreshFavorites();
    refreshOrders();
    refreshCategories();
    refreshNotifications();
    refreshSettings();
  }, [loadUser, refreshFavorites, refreshOrders, refreshCategories, refreshNotifications, refreshSettings]);

  // Switch demo persona
  const switchUserRole = async (userId: string) => {
    try {
      const res = await api.switchPersona(userId);
      if (res.success) {
        setCurrentUser(res.user);
        showToast(`Switched active persona to ${res.user.name} (${res.user.role})`, 'info');
        refreshFavorites();
        refreshOrders();
        refreshNotifications();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to switch role';
      showToast(msg, 'error');
    }
  };

  const login = async (email: string) => {
    try {
      const res = await api.login(email);
      if (res.success) {
        setCurrentUser(res.user);
        showToast(`Welcome back, ${res.user.name}!`, 'success');
        refreshFavorites();
        refreshOrders();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      showToast(msg, 'error');
    }
  };

  const register = async (data: Partial<User> & { businessName?: string; businessCategory?: string }) => {
    try {
      const res = await api.register(data);
      if (res.success) {
        setCurrentUser(res.user);
        showToast(`Account created successfully! Welcome to Made in Rwanda.`, 'success');
        refreshFavorites();
        refreshOrders();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed';
      showToast(msg, 'error');
      throw err;
    }
  };

  const updateProfile = async (data: Partial<User>) => {
    try {
      const res = await api.updateProfile(data);
      if (res.success) {
        setCurrentUser(res.user);
        showToast('Profile updated successfully!', 'success');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Update failed';
      showToast(msg, 'error');
    }
  };

  const toggleFavorite = async (product: Product) => {
    try {
      const res = await api.toggleFavorite(product.id);
      if (res.success) {
        if (res.favorited) {
          setFavorites(prev => [product, ...prev]);
          setFavoriteIds(prev => new Set(prev).add(product.id));
          showToast(`Added "${product.name}" to favorites`, 'success');
        } else {
          setFavorites(prev => prev.filter(p => p.id !== product.id));
          setFavoriteIds(prev => {
            const next = new Set(prev);
            next.delete(product.id);
            return next;
          });
          showToast(`Removed "${product.name}" from favorites`, 'info');
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error updating favorites';
      showToast(msg, 'error');
    }
  };

  const openProductDetails = (product: Product) => setSelectedProduct(product);
  const closeProductDetails = () => setSelectedProduct(null);

  const openOrderModal = (product: Product) => {
    setOrderProduct(product);
  };
  const closeOrderModal = () => setOrderProduct(null);

  const openContactModal = (product: Product, business?: Business) => {
    setContactProduct(product);
    setContactBusiness(business || null);
  };
  const closeContactModal = () => {
    setContactProduct(null);
    setContactBusiness(null);
  };

  const unreadNotificationCount = notifications.filter(n => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        currentUser,
        allUsers,
        isLoadingUser,
        switchUserRole,
        login,
        register,
        updateProfile,
        language,
        setLanguage,
        t,
        currency,
        setCurrency,
        formatPrice,
        favorites,
        favoriteIds,
        toggleFavorite,
        orders,
        refreshOrders,
        categories,
        siteSettings,
        refreshCategories,
        notifications,
        unreadNotificationCount,
        refreshNotifications,
        selectedProduct,
        openProductDetails,
        closeProductDetails,
        orderProduct,
        openOrderModal,
        closeOrderModal,
        contactProduct,
        contactBusiness,
        openContactModal,
        closeContactModal,
        globalSearchQuery,
        setGlobalSearchQuery,
        selectedCategoryFilter,
        setSelectedCategoryFilter,
        selectedDistrictFilter,
        setSelectedDistrictFilter,
        toasts,
        showToast,
        removeToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
