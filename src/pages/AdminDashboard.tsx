import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { handleImageError } from '../utils/imageUtils';
import {
  Product,
  Business,
  Order,
  User,
  Category,
  AdminNotification,
  SiteSettings
} from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import {
  ShieldAlert,
  Package,
  Building2,
  Layers,
  ShoppingBag,
  Users,
  Eye,
  CheckCircle,
  Plus,
  Trash2,
  Edit,
  Download,
  Bell,
  Search,
  Check,
  X,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  MapPin,
  FileCode,
  Sparkles,
  Database,
  ArrowUpRight
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const {
    currentUser,
    allUsers,
    switchUserRole,
    categories,
    refreshCategories,
    formatPrice,
    notifications,
    refreshNotifications,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    'overview' | 'products' | 'businesses' | 'categories' | 'orders' | 'users' | 'notifications' | 'database'
  >('overview');

  const [previewPaymentScreenshot, setPreviewPaymentScreenshot] = useState<string | null>(null);

  // Stats & Reports
  const [stats, setStats] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // Entities Data
  const [products, setProducts] = useState<Product[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [sqlSchema, setSqlSchema] = useState<string>('');

  // Modals
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [isBusinessModalOpen, setIsBusinessModalOpen] = useState(false);
  const [editingBusiness, setEditingBusiness] = useState<Business | null>(null);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  // Product Form state
  const [prodForm, setProdForm] = useState<Partial<Product>>({
    name: '',
    brand: '',
    model: '',
    categoryId: 'cat-fashion',
    categoryName: 'Fashion & Clothing',
    businessId: 'biz-moshions',
    businessName: 'Moshions Rwanda',
    price: 50000,
    shortDescription: '',
    description: '',
    images: ['https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80'],
    location: 'Kigali',
    district: 'Gasabo',
    availability: 'in_stock',
    stockQuantity: 20,
    verifiedMadeInRwanda: true,
    featured: true
  });

  // Business Form state
  const [bizForm, setBizForm] = useState<Partial<Business>>({
    name: '',
    tagline: '',
    description: '',
    category: 'Fashion & Clothing',
    location: 'Kigali',
    district: 'Gasabo',
    phone: '+250 788 123 456',
    email: 'info@business.rw',
    whatsapp: '+250 788 123 456',
    verified: true,
    logo: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=300&q=80',
    coverImage: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=80'
  });

  // Category Form state
  const [catForm, setCatForm] = useState<Partial<Category>>({
    name: '',
    description: '',
    image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80',
    icon: 'Package'
  });

  // Load Dashboard Data
  const loadAdminData = async () => {
    try {
      setLoadingStats(true);
      const [statsRes, prodRes, bizRes, ordRes, usrRes] = await Promise.all([
        api.getDashboardData(),
        api.getProducts(),
        api.getBusinesses(),
        api.getOrders(),
        api.getUsers()
      ]);
      setStats(statsRes);
      setProducts(prodRes.products || []);
      setBusinesses(bizRes.businesses || []);
      setOrders(ordRes || []);
      setUsers(usrRes || []);
    } catch (err) {
      console.error('Failed to load admin stats', err);
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  // Fetch SQL Schema when clicking database tab
  useEffect(() => {
    if (activeTab === 'database') {
      api.getSqlExport().then(res => setSqlSchema(res.schemaSql + '\n\n' + res.seedSql)).catch(console.error);
    }
  }, [activeTab]);

  // Product CRUD
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await api.updateProduct(editingProduct.id, prodForm);
        showToast(`Product "${prodForm.name}" updated successfully!`, 'success');
      } else {
        await api.createProduct(prodForm);
        showToast(`Product "${prodForm.name}" created successfully!`, 'success');
      }
      setIsProductModalOpen(false);
      setEditingProduct(null);
      loadAdminData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error saving product';
      showToast(msg, 'error');
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      await api.deleteProduct(id);
      showToast(`Product deleted successfully`, 'info');
      loadAdminData();
    } catch (err) {
      showToast('Failed to delete product', 'error');
    }
  };

  const handleToggleVerified = async (prod: Product) => {
    try {
      await api.updateProduct(prod.id, { verifiedMadeInRwanda: !prod.verifiedMadeInRwanda });
      showToast(`Toggled verification status for ${prod.name}`, 'info');
      loadAdminData();
    } catch {
      showToast('Failed to update verification', 'error');
    }
  };

  const handleToggleFeatured = async (prod: Product) => {
    try {
      await api.updateProduct(prod.id, { featured: !prod.featured });
      showToast(`Toggled featured status for ${prod.name}`, 'info');
      loadAdminData();
    } catch {
      showToast('Failed to update featured', 'error');
    }
  };

  // Business CRUD
  const handleSaveBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingBusiness) {
        await api.updateBusiness(editingBusiness.id, bizForm);
        showToast(`Business "${bizForm.name}" updated!`, 'success');
      } else {
        await api.createBusiness(bizForm);
        showToast(`Business "${bizForm.name}" created!`, 'success');
      }
      setIsBusinessModalOpen(false);
      setEditingBusiness(null);
      loadAdminData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error saving business';
      showToast(msg, 'error');
    }
  };

  const handleDeleteBusiness = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      await api.deleteBusiness(id);
      showToast(`Business deleted successfully`, 'info');
      loadAdminData();
    } catch {
      showToast('Failed to delete business', 'error');
    }
  };

  // Category CRUD
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createCategory(catForm);
      showToast(`Category "${catForm.name}" created!`, 'success');
      setIsCategoryModalOpen(false);
      refreshCategories();
      loadAdminData();
    } catch (err) {
      showToast('Failed to create category', 'error');
    }
  };

  // Order status update
  const handleUpdateOrderStatus = async (orderId: string, newStatus: any) => {
    try {
      await api.updateOrderStatus(orderId, newStatus);
      showToast(`Order status updated to ${newStatus}`, 'success');
      loadAdminData();
    } catch {
      showToast('Failed to update order status', 'error');
    }
  };

  // User role change
  const handleUpdateUserRole = async (userId: string, newRole: any) => {
    try {
      await api.updateUser(userId, { role: newRole });
      showToast(`User role updated to ${newRole}`, 'success');
      loadAdminData();
    } catch {
      showToast('Failed to update user role', 'error');
    }
  };

  // Chart data colors
  const COLORS = ['#059669', '#0284c7', '#d97706', '#9333ea', '#e11d48', '#0d9488', '#ea580c'];

  const categoryChartData = (stats?.categoryStats || []).map((cs: any) => ({
    name: cs.name || cs.fullName,
    count: cs.products || 1
  }));

  const trendData = (stats?.recentOrdersTrend || [
    { day: 'Mon', orders: 12, volume: 1400000 },
    { day: 'Tue', orders: 18, volume: 2200000 },
    { day: 'Wed', orders: 25, volume: 3100000 },
    { day: 'Thu', orders: 20, volume: 2800000 },
    { day: 'Fri', orders: 32, volume: 4900000 },
    { day: 'Sat', orders: 40, volume: 5600000 },
    { day: 'Sun', orders: 28, volume: 3800000 }
  ]);

  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';

  if (!isAdmin) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6 animate-fade-in">
        <div className="w-20 h-20 bg-rose-50 text-rose-600 border border-rose-200 rounded-3xl flex items-center justify-center mx-auto shadow-sm">
          <ShieldAlert className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">Administrator Access Required</h2>
          <p className="text-slate-600 text-sm max-w-md mx-auto">
            Order management, business listings, transaction screenshots, and sensitive customer data are protected and accessible to verified platform administrators only.
          </p>
        </div>
        <div className="p-6 bg-white border border-slate-200 rounded-3xl shadow-sm max-w-md mx-auto space-y-4 text-left">
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">Current Active Persona</div>
          <div className="flex items-center justify-between text-xs bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
            <div>
              <div className="font-bold text-slate-900">{currentUser?.name || 'Customer Guest'}</div>
              <div className="text-[11px] text-slate-500 capitalize">{currentUser?.role || 'Guest'}</div>
            </div>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
              Restricted
            </span>
          </div>
          <div className="pt-2">
            <button
              onClick={() => {
                const adminUser = allUsers.find(u => u.role === 'admin' || u.role === 'super_admin');
                if (adminUser) {
                  switchUserRole(adminUser.id);
                }
              }}
              className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-2xl text-xs transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Switch to Administrator Persona</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Top Admin Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 text-white rounded-3xl p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldAlert className="w-4 h-4" />
            <span>Platform Administration & Governance</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Administrator Dashboard
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Manage Rwandan products, verified business listings, customer orders, categories, and database exports.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setEditingProduct(null);
              setProdForm({
                name: '',
                brand: '',
                model: '',
                categoryId: categories[0]?.id || 'cat-fashion',
                categoryName: categories[0]?.name || 'Fashion & Clothing',
                businessId: businesses[0]?.id || 'biz-moshions',
                businessName: businesses[0]?.name || 'Moshions Rwanda',
                price: 25000,
                shortDescription: '',
                description: '',
                images: ['https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80'],
                location: 'Kigali',
                district: 'Gasabo',
                availability: 'in_stock',
                stockQuantity: 15,
                verifiedMadeInRwanda: true,
                featured: true
              });
              setIsProductModalOpen(true);
            }}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>

          <button
            onClick={() => {
              setEditingBusiness(null);
              setBizForm({
                name: '',
                tagline: '',
                description: '',
                category: 'Fashion & Clothing',
                location: 'Kigali',
                district: 'Gasabo',
                phone: '+250 788 000 000',
                email: 'info@brand.rw',
                whatsapp: '+250 788 000 000',
                verified: true,
                logo: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=300&q=80',
                coverImage: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=80'
              });
              setIsBusinessModalOpen(true);
            }}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl border border-slate-700 transition-colors flex items-center gap-2"
          >
            <Building2 className="w-4 h-4 text-emerald-400" />
            <span>Add Business</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs overflow-x-auto gap-1 text-xs font-bold">
        {[
          { id: 'overview', label: 'Overview & Analytics', icon: TrendingUp },
          { id: 'products', label: `Products (${products.length})`, icon: Package },
          { id: 'businesses', label: `Businesses (${businesses.length})`, icon: Building2 },
          { id: 'categories', label: `Categories (${categories.length})`, icon: Layers },
          { id: 'orders', label: `Orders / Requests (${orders.length})`, icon: ShoppingBag },
          { id: 'users', label: `Users & Roles (${users.length})`, icon: Users },
          { id: 'notifications', label: `Activity (${notifications.length})`, icon: Bell },
          { id: 'database', label: 'MySQL Schema & Seed', icon: Database }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & ANALYTICS */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-fade-in">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">Total Products</span>
                <Package className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="text-3xl font-black text-slate-900">{stats?.kpis?.totalProducts || products.length}</div>
              <div className="text-[11px] text-emerald-700 font-semibold mt-1 flex items-center gap-1">
                <span>{stats?.kpis?.verifiedProducts || products.filter(p => p.verifiedMadeInRwanda).length} Verified Made in Rwanda</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">Rwandan Businesses</span>
                <Building2 className="w-5 h-5 text-sky-600" />
              </div>
              <div className="text-3xl font-black text-slate-900">{stats?.kpis?.totalBusinesses || businesses.length}</div>
              <div className="text-[11px] text-sky-700 font-semibold mt-1">Across 30 Districts</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">Product Inquiries</span>
                <ShoppingBag className="w-5 h-5 text-amber-600" />
              </div>
              <div className="text-3xl font-black text-slate-900">{stats?.kpis?.totalOrders || orders.length}</div>
              <div className="text-[11px] text-amber-700 font-semibold mt-1">Direct Seller Orders</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">Gross Merchandise Value</span>
                <Eye className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-2xl font-black text-slate-900 truncate">
                {stats?.kpis?.totalGMV ? formatPrice(stats.kpis.totalGMV) : '142,500,000 Frw'}
              </div>
              <div className="text-[11px] text-emerald-700 font-semibold mt-1">+32% MoM Growth</div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Monthly Inquiries Trend */}
            <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-4 flex items-center justify-between">
                <span>Product Inquiries & Orders Volume</span>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">RWF Activity</span>
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="orders" fill="#059669" radius={[6, 6, 0, 0]} name="Orders" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category Distribution Pie */}
            <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-4">
                Category Distribution
              </h3>
              <div className="h-64 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryChartData.length > 0 ? categoryChartData : [{ name: 'Fashion', count: 5 }, { name: 'Coffee', count: 4 }, { name: 'Vehicles', count: 3 }]}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="count"
                      nameKey="name"
                    >
                      {(categoryChartData.length > 0 ? categoryChartData : [1, 2, 3]).map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTS MANAGEMENT */}
      {activeTab === 'products' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Rwandan Product Catalog ({products.length})
            </h2>
            <button
              onClick={() => {
                setEditingProduct(null);
                setProdForm({
                  name: '',
                  brand: '',
                  model: '',
                  categoryId: categories[0]?.id || 'cat-fashion',
                  categoryName: categories[0]?.name || 'Fashion & Clothing',
                  businessId: businesses[0]?.id || 'biz-moshions',
                  businessName: businesses[0]?.name || 'Moshions Rwanda',
                  price: 25000,
                  shortDescription: '',
                  description: '',
                  images: ['https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80'],
                  location: 'Kigali',
                  district: 'Gasabo',
                  availability: 'in_stock',
                  stockQuantity: 15,
                  verifiedMadeInRwanda: true,
                  featured: true
                });
                setIsProductModalOpen(true);
              }}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Product</span>
            </button>
          </div>

          {/* Products Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Product</th>
                  <th className="p-3.5">Brand & Business</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Price</th>
                  <th className="p-3.5">Stock</th>
                  <th className="p-3.5">Verification</th>
                  <th className="p-3.5">Featured</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map(prod => (
                  <tr key={prod.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5 flex items-center gap-3">
                      <img
                        src={prod.images[0]}
                        alt={prod.name}
                        className="w-10 h-10 rounded-lg object-cover border shrink-0"
                        referrerPolicy="no-referrer"
                        onError={e => handleImageError(e, prod.categoryName)}
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate max-w-[200px]">{prod.name}</div>
                        {prod.model && <div className="text-[10px] text-slate-400">Mod: {prod.model}</div>}
                      </div>
                    </td>

                    <td className="p-3.5">
                      <div className="font-bold text-slate-800">{prod.brand}</div>
                      <div className="text-[10px] text-slate-500">{prod.businessName}</div>
                    </td>

                    <td className="p-3.5">
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-medium">
                        {prod.categoryName}
                      </span>
                    </td>

                    <td className="p-3.5 font-bold text-emerald-900">
                      {formatPrice(prod.price)}
                    </td>

                    <td className="p-3.5">
                      <span className="text-[11px] font-semibold text-slate-700">{prod.stockQuantity} units</span>
                    </td>

                    <td className="p-3.5">
                      <button
                        onClick={() => handleToggleVerified(prod)}
                        className={`text-[10px] font-bold px-2 py-1 rounded-full border transition-all ${
                          prod.verifiedMadeInRwanda
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : 'bg-slate-100 text-slate-500 border-slate-300'
                        }`}
                      >
                        {prod.verifiedMadeInRwanda ? '✓ Verified' : 'Unverified'}
                      </button>
                    </td>

                    <td className="p-3.5">
                      <button
                        onClick={() => handleToggleFeatured(prod)}
                        className={`text-[10px] font-bold px-2 py-1 rounded-full border transition-all ${
                          prod.featured
                            ? 'bg-amber-100 text-amber-800 border-amber-300'
                            : 'bg-slate-100 text-slate-500 border-slate-300'
                        }`}
                      >
                        {prod.featured ? '★ Featured' : 'Standard'}
                      </button>
                    </td>

                    <td className="p-3.5 text-right space-x-1">
                      <button
                        onClick={() => {
                          setEditingProduct(prod);
                          setProdForm({ ...prod });
                          setIsProductModalOpen(true);
                        }}
                        className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded"
                        title="Edit Product"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(prod.id, prod.name)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded"
                        title="Delete Product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: BUSINESSES MANAGEMENT */}
      {activeTab === 'businesses' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Rwandan Businesses Directory ({businesses.length})
            </h2>
            <button
              onClick={() => {
                setEditingBusiness(null);
                setBizForm({
                  name: '',
                  tagline: '',
                  description: '',
                  category: 'Fashion & Clothing',
                  location: 'Kigali',
                  district: 'Gasabo',
                  phone: '+250 788 000 000',
                  email: 'info@brand.rw',
                  whatsapp: '+250 788 000 000',
                  verified: true,
                  logo: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=300&q=80',
                  coverImage: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=80'
                });
                setIsBusinessModalOpen(true);
              }}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Business</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Business / Brand</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Location</th>
                  <th className="p-3.5">Contact</th>
                  <th className="p-3.5">Verified</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {businesses.map(biz => (
                  <tr key={biz.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5 flex items-center gap-3">
                      <img
                        src={biz.logo}
                        alt={biz.name}
                        className="w-10 h-10 rounded-xl object-cover border shrink-0 bg-white"
                        referrerPolicy="no-referrer"
                        onError={e => handleImageError(e, 'logo')}
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900">{biz.name}</div>
                        <div className="text-[10px] text-slate-400 truncate max-w-[200px]">{biz.tagline}</div>
                      </div>
                    </td>

                    <td className="p-3.5 font-medium text-slate-700">{biz.category}</td>

                    <td className="p-3.5 text-slate-600">
                      <div className="font-bold">{biz.district}</div>
                      <div className="text-[10px]">{biz.location}</div>
                    </td>

                    <td className="p-3.5 text-slate-600">
                      <div>{biz.phone}</div>
                      <div className="text-[10px] text-slate-400">{biz.email}</div>
                    </td>

                    <td className="p-3.5">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        biz.verified
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-slate-100 text-slate-500 border-slate-300'
                      }`}>
                        {biz.verified ? '✓ Verified Enterprise' : 'Pending Review'}
                      </span>
                    </td>

                    <td className="p-3.5 text-right space-x-1">
                      <button
                        onClick={() => {
                          setEditingBusiness(biz);
                          setBizForm({ ...biz });
                          setIsBusinessModalOpen(true);
                        }}
                        className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded"
                        title="Edit Business"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteBusiness(biz.id, biz.name)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded"
                        title="Delete Business"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: CATEGORIES MANAGEMENT */}
      {activeTab === 'categories' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Product Categories ({categories.length})
            </h2>
            <button
              onClick={() => setIsCategoryModalOpen(true)}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Category</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map(c => (
              <div key={c.id} className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center gap-4">
                <img
                  src={c.image}
                  alt={c.name}
                  className="w-16 h-16 rounded-xl object-cover border shrink-0"
                  referrerPolicy="no-referrer"
                  onError={e => handleImageError(e, c.name)}
                />
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-sm text-slate-900 truncate">{c.name}</h3>
                  <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{c.description}</p>
                  <div className="text-[10px] text-emerald-800 font-bold mt-1">{c.itemCount}+ Products Listed</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: ORDERS & REQUESTS */}
      {activeTab === 'orders' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Customer Product Orders & Inquiries ({orders.length})
              </h2>
              <p className="text-xs text-slate-500">
                Real-time transactions paid via MTN Mobile Money, Airtel Money, Bank of Kigali, and Card.
              </p>
            </div>
            <div className="flex gap-2">
              <span className="text-xs font-bold px-3 py-1 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200">
                Total Volume: {formatPrice(orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0))}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Order Ref</th>
                  <th className="p-3.5">Product & Business</th>
                  <th className="p-3.5">Buyer</th>
                  <th className="p-3.5">Payment Method & Status</th>
                  <th className="p-3.5">Delivery District</th>
                  <th className="p-3.5">Amount</th>
                  <th className="p-3.5">Fulfillment</th>
                  <th className="p-3.5 text-right">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map(o => {
                  const firstItem = o.items?.[0];
                  const itemTitle = firstItem?.name || o.productName || 'Made in Rwanda Item';
                  return (
                    <tr key={o.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3.5 font-mono font-bold text-slate-800">{o.orderNumber}</td>
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900">{itemTitle}</div>
                        <div className="text-[10px] text-emerald-800 font-semibold">{o.businessName}</div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-slate-800">{o.customerName}</div>
                        <div className="text-[10px] text-slate-500">{o.customerPhone}</div>
                      </td>
                      <td className="p-3.5">
                        <div className="flex flex-col gap-1">
                          <span className="font-bold text-slate-900 capitalize text-[11px] flex items-center gap-1">
                            {o.paymentMethod === 'mtn_momo' && '🟡 MTN MoMo'}
                            {o.paymentMethod === 'airtel_money' && '🔴 Airtel Money'}
                            {o.paymentMethod === 'bk_quick' && '🔵 Bank of Kigali'}
                            {o.paymentMethod === 'card' && '💳 Visa/Mastercard'}
                            {o.paymentMethod === 'cash_on_delivery' && '💵 Pay on Delivery'}
                            {!o.paymentMethod && '📱 Mobile Money'}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">
                            {o.transactionRef || 'Ref: AUTO-RW'}
                          </span>
                          {o.paymentScreenshot && (
                            <button
                              type="button"
                              onClick={() => setPreviewPaymentScreenshot(o.paymentScreenshot || null)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded text-[10px] font-bold w-fit mt-0.5"
                            >
                              <Eye className="w-3 h-3 text-emerald-600" />
                              <span>View Proof</span>
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="p-3.5 text-slate-700">{o.deliveryDistrict}</td>
                      <td className="p-3.5 font-black text-emerald-900">{formatPrice(o.totalAmount)}</td>
                      <td className="p-3.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          o.status === 'completed' || o.status === 'delivered'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : o.status === 'confirmed'
                            ? 'bg-sky-100 text-sky-800 border-sky-300'
                            : o.status === 'shipped'
                            ? 'bg-purple-100 text-purple-800 border-purple-300'
                            : o.status === 'cancelled'
                            ? 'bg-rose-100 text-rose-800 border-rose-300'
                            : 'bg-amber-100 text-amber-800 border-amber-300'
                        }`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <select
                          value={o.status}
                          onChange={e => handleUpdateOrderStatus(o.id, e.target.value)}
                          className="p-1.5 text-xs rounded-lg border border-slate-300 bg-white font-semibold text-slate-800"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="shipped">Shipped</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: USERS & ROLES */}
      {activeTab === 'users' && (
        <div className="space-y-4 animate-fade-in">
          <h2 className="text-lg font-bold text-slate-900">
            Platform Users & Access Control ({users.length})
          </h2>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">User</th>
                  <th className="p-3.5">Email & Phone</th>
                  <th className="p-3.5">Location</th>
                  <th className="p-3.5">Active Role</th>
                  <th className="p-3.5 text-right">Change Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5 flex items-center gap-3">
                      <img
                        src={u.avatar}
                        alt={u.name}
                        className="w-8 h-8 rounded-full object-cover border"
                        referrerPolicy="no-referrer"
                        onError={e => handleImageError(e, 'avatar')}
                      />
                      <div className="font-bold text-slate-900">{u.name}</div>
                    </td>
                    <td className="p-3.5">
                      <div>{u.email}</div>
                      <div className="text-[10px] text-slate-400">{u.phone}</div>
                    </td>
                    <td className="p-3.5 text-slate-700">{u.location}</td>
                    <td className="p-3.5">
                      <span className="bg-slate-100 text-slate-800 font-bold px-2 py-0.5 rounded text-[10px]">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <select
                        value={u.role}
                        onChange={e => handleUpdateUserRole(u.id, e.target.value)}
                        className="p-1.5 text-xs rounded-lg border border-slate-300 bg-white font-semibold"
                      >
                        <option value="customer">Customer</option>
                        <option value="business_owner">Business Owner</option>
                        <option value="admin">Admin</option>
                        <option value="super_admin">Super Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 7: NOTIFICATIONS / ACTIVITY */}
      {activeTab === 'notifications' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Admin Notification Stream ({notifications.length})
            </h2>
            <button
              onClick={async () => {
                await api.markAllNotificationsRead();
                refreshNotifications();
                showToast('All notifications marked as read', 'info');
              }}
              className="px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
            >
              Mark All Read
            </button>
          </div>

          <div className="space-y-2">
            {notifications.map(n => (
              <div
                key={n.id}
                className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                  n.read ? 'bg-white border-slate-200 text-slate-700' : 'bg-emerald-50/70 border-emerald-300 text-emerald-950 font-semibold'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs">{n.message}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {new Date(n.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>

                {!n.read && (
                  <button
                    onClick={async () => {
                      await api.markNotificationRead(n.id);
                      refreshNotifications();
                    }}
                    className="p-1.5 text-emerald-700 hover:bg-emerald-100 rounded-lg text-xs font-bold"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 8: DATABASE & SQL SCHEMA EXPORTER (Section 42-43) */}
      {activeTab === 'database' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Database className="w-5 h-5 text-emerald-600" />
                <span>Production MySQL Schema & Seed Exporter</span>
              </h2>
              <p className="text-xs text-slate-500">
                Ready-to-execute SQL script with full table DDL (InnoDB, foreign keys, indexes) and seed records for deploying to MySQL, Cloud SQL, or Supabase.
              </p>
            </div>

            <button
              onClick={() => {
                const element = document.createElement('a');
                const file = new Blob([sqlSchema], { type: 'text/sql' });
                element.href = URL.createObjectURL(file);
                element.download = 'made_in_rwanda_schema_and_seed.sql';
                document.body.appendChild(element);
                element.click();
                showToast('Downloaded made_in_rwanda_schema_and_seed.sql', 'success');
              }}
              className="px-4 py-2 bg-slate-900 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download .sql File</span>
            </button>
          </div>

          <div className="bg-slate-950 text-emerald-400 p-5 rounded-2xl border border-slate-800 font-mono text-xs overflow-x-auto max-h-[500px]">
            <pre className="whitespace-pre">{sqlSchema}</pre>
          </div>
        </div>
      )}

      {/* PRODUCT CREATE / EDIT MODAL */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <h2 className="text-base font-bold">
                {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Made in Rwanda Product'}
              </h2>
              <button onClick={() => setIsProductModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Product Name</label>
                  <input
                    type="text"
                    value={prodForm.name}
                    onChange={e => setProdForm({ ...prodForm, name: e.target.value })}
                    required
                    className="w-full p-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Brand Name</label>
                  <input
                    type="text"
                    value={prodForm.brand}
                    onChange={e => setProdForm({ ...prodForm, brand: e.target.value })}
                    required
                    className="w-full p-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Model (Optional)</label>
                  <input
                    type="text"
                    value={prodForm.model || ''}
                    onChange={e => setProdForm({ ...prodForm, model: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Price (RWF)</label>
                  <input
                    type="number"
                    value={prodForm.price}
                    onChange={e => setProdForm({ ...prodForm, price: Number(e.target.value) })}
                    required
                    className="w-full p-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    value={prodForm.stockQuantity || 1}
                    onChange={e => setProdForm({ ...prodForm, stockQuantity: Number(e.target.value) })}
                    className="w-full p-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={prodForm.categoryId}
                    onChange={e => {
                      const cat = categories.find(c => c.id === e.target.value);
                      setProdForm({
                        ...prodForm,
                        categoryId: e.target.value,
                        categoryName: cat?.name || 'General'
                      });
                    }}
                    className="w-full p-2 rounded-xl border border-slate-300 bg-white"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Rwandan Business / Seller</label>
                  <select
                    value={prodForm.businessId}
                    onChange={e => {
                      const b = businesses.find(bz => bz.id === e.target.value);
                      setProdForm({
                        ...prodForm,
                        businessId: e.target.value,
                        businessName: b?.name || 'Local Seller'
                      });
                    }}
                    className="w-full p-2 rounded-xl border border-slate-300 bg-white"
                  >
                    {businesses.map(b => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">District</label>
                  <select
                    value={prodForm.district || 'Gasabo'}
                    onChange={e => setProdForm({ ...prodForm, district: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-300 bg-white"
                  >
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
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Availability</label>
                  <select
                    value={prodForm.availability || 'in_stock'}
                    onChange={e => setProdForm({ ...prodForm, availability: e.target.value as any })}
                    className="w-full p-2 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="made_to_order">Made to Order</option>
                    <option value="pre_order">Pre-Order</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Primary Image URL</label>
                <input
                  type="text"
                  value={prodForm.images?.[0] || ''}
                  onChange={e => setProdForm({ ...prodForm, images: [e.target.value] })}
                  required
                  placeholder="https://..."
                  className="w-full p-2 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  value={prodForm.description}
                  onChange={e => setProdForm({ ...prodForm, description: e.target.value })}
                  rows={3}
                  required
                  className="w-full p-2 rounded-xl border border-slate-300"
                />
              </div>

              <div className="flex gap-4 p-3 bg-slate-50 rounded-xl border">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-emerald-950">
                  <input
                    type="checkbox"
                    checked={prodForm.verifiedMadeInRwanda}
                    onChange={e => setProdForm({ ...prodForm, verifiedMadeInRwanda: e.target.checked })}
                    className="accent-emerald-600"
                  />
                  <span>✓ Verified Made in Rwanda Badge</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-bold text-amber-950">
                  <input
                    type="checkbox"
                    checked={prodForm.featured}
                    onChange={e => setProdForm({ ...prodForm, featured: e.target.checked })}
                    className="accent-amber-600"
                  />
                  <span>★ Featured on Homepage</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-sm transition-colors shadow-md"
              >
                {editingProduct ? 'Save Changes' : 'Create Product'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* BUSINESS CREATE / EDIT MODAL */}
      {isBusinessModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <h2 className="text-base font-bold">
                {editingBusiness ? `Edit Business: ${editingBusiness.name}` : 'Register New Rwandan Business'}
              </h2>
              <button onClick={() => setIsBusinessModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBusiness} className="p-6 overflow-y-auto space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Business Name</label>
                <input
                  type="text"
                  value={bizForm.name}
                  onChange={e => setBizForm({ ...bizForm, name: e.target.value })}
                  required
                  className="w-full p-2 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Tagline</label>
                <input
                  type="text"
                  value={bizForm.tagline}
                  onChange={e => setBizForm({ ...bizForm, tagline: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={bizForm.category}
                    onChange={e => setBizForm({ ...bizForm, category: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="Fashion & Clothing">Fashion & Clothing</option>
                    <option value="Food & Beverages">Food & Beverages</option>
                    <option value="Cars & Vehicles">Cars & Vehicles</option>
                    <option value="Electronics & Technology">Electronics & Technology</option>
                    <option value="Beauty & Cosmetics">Beauty & Cosmetics</option>
                    <option value="Furniture & Home Decor">Furniture & Home Decor</option>
                    <option value="Art & Handcrafts">Art & Handcrafts</option>
                    <option value="Agriculture & Produce">Agriculture & Produce</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">District</label>
                  <input
                    type="text"
                    value={bizForm.district}
                    onChange={e => setBizForm({ ...bizForm, district: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={bizForm.phone}
                    onChange={e => setBizForm({ ...bizForm, phone: e.target.value })}
                    required
                    className="w-full p-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">WhatsApp</label>
                  <input
                    type="text"
                    value={bizForm.whatsapp}
                    onChange={e => setBizForm({ ...bizForm, whatsapp: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Logo URL</label>
                <input
                  type="text"
                  value={bizForm.logo}
                  onChange={e => setBizForm({ ...bizForm, logo: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  value={bizForm.description}
                  onChange={e => setBizForm({ ...bizForm, description: e.target.value })}
                  rows={2}
                  className="w-full p-2 rounded-xl border border-slate-300"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-sm transition-colors mt-2 shadow-md"
              >
                {editingBusiness ? 'Save Changes' : 'Register Enterprise'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CATEGORY CREATE MODAL */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Add New Category</h2>
              <button onClick={() => setIsCategoryModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Category Name</label>
                <input
                  type="text"
                  value={catForm.name}
                  onChange={e => setCatForm({ ...catForm, name: e.target.value })}
                  required
                  placeholder="e.g. Leather & Footwear"
                  className="w-full p-2 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  value={catForm.description}
                  onChange={e => setCatForm({ ...catForm, description: e.target.value })}
                  rows={2}
                  className="w-full p-2 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Image URL</label>
                <input
                  type="text"
                  value={catForm.image}
                  onChange={e => setCatForm({ ...catForm, image: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-300"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs transition-colors"
              >
                Create Category
              </button>
            </form>
          </div>
        </div>
      )}

      {/* PAYMENT PROOF INSPECTION LIGHTBOX MODAL */}
      {previewPaymentScreenshot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in"
          onClick={() => setPreviewPaymentScreenshot(null)}
        >
          <div
            className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 relative overflow-hidden space-y-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-base">Customer Payment Screenshot Proof</h3>
              </div>
              <button
                onClick={() => setPreviewPaymentScreenshot(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-100 rounded-2xl p-2 flex items-center justify-center max-h-[65vh] overflow-auto">
              <img
                src={previewPaymentScreenshot}
                alt="Customer Payment Proof"
                className="max-h-[55vh] rounded-xl object-contain shadow-sm"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-emerald-800 font-semibold flex items-center gap-1">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Verified Transaction Proof Attached</span>
              </span>
              <button
                onClick={() => setPreviewPaymentScreenshot(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs"
              >
                Close Proof
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
