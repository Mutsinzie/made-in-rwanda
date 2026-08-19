import { Product, Business, Category, Order, User, Review, ActivityLog, AdminNotification, SiteSettings, PaymentMethod, PaymentStatus } from '../types';

const BASE_URL = '/api';

export async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {})
    },
    ...options
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(errorData.error || `HTTP ${res.status}`);
  }

  return res.json();
}

export const api = {
  // Auth & User
  getCurrentUser: () => fetchApi<{ user: User; allUsers: User[] }>('/auth/me'),
  switchPersona: (userId: string) => fetchApi<{ success: boolean; user: User }>('/auth/demo-switch', {
    method: 'POST',
    body: JSON.stringify({ userId })
  }),
  login: (email: string) => fetchApi<{ success: boolean; user: User }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email })
  }),
  register: (data: Partial<User> & { businessName?: string; businessCategory?: string }) =>
    fetchApi<{ success: boolean; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  updateProfile: (data: Partial<User>) => fetchApi<{ success: boolean; user: User }>('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  getUsers: () => fetchApi<User[]>('/admin/users'),
  updateUser: (id: string, data: { role?: User['role']; status?: User['status'] }) =>
    fetchApi<{ success: boolean; user: User }>(`/admin/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    }),

  // Products
  getProducts: (params?: Record<string, string | number | boolean | undefined>) => {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== '') query.append(k, String(v));
      });
    }
    return fetchApi<{ total: number; products: Product[] }>(`/products?${query.toString()}`);
  },
  getProductById: (id: string) =>
    fetchApi<{
      product: Product;
      business: Business;
      reviews: Review[];
      relatedProducts: Product[];
      isFavorite: boolean;
    }>(`/products/${id}`),
  createProduct: (data: Partial<Product>) =>
    fetchApi<{ success: boolean; product: Product }>('/products', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  updateProduct: (id: string, data: Partial<Product>) =>
    fetchApi<{ success: boolean; product: Product }>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  updateProductStatus: (id: string, data: { status?: Product['status']; verifiedMadeInRwanda?: boolean; featured?: boolean; popular?: boolean; availability?: Product['availability'] }) =>
    fetchApi<{ success: boolean; product: Product }>(`/products/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    }),
  deleteProduct: (id: string) =>
    fetchApi<{ success: boolean }>(`/products/${id}`, { method: 'DELETE' }),
  likeProduct: (id: string) =>
    fetchApi<{ success: boolean; likesCount: number }>(`/products/${id}/like`, { method: 'POST' }),
  toggleFavorite: (id: string) =>
    fetchApi<{ success: boolean; favorited: boolean }>(`/products/${id}/favorite`, { method: 'POST' }),
  getFavorites: () => fetchApi<{ products: Product[] }>('/favorites'),
  addReview: (productId: string, data: { rating: number; comment: string }) =>
    fetchApi<{ success: boolean; review: Review }>(`/products/${productId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  // Businesses
  getBusinesses: (params?: Record<string, string | undefined>) => {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== '') query.append(k, v);
      });
    }
    return fetchApi<{ total: number; businesses: Business[] }>(`/businesses?${query.toString()}`);
  },
  getBusinessById: (id: string) =>
    fetchApi<{ business: Business; products: Product[] }>(`/businesses/${id}`),
  createBusiness: (data: Partial<Business>) =>
    fetchApi<{ success: boolean; business: Business }>('/businesses', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  updateBusiness: (id: string, data: Partial<Business>) =>
    fetchApi<{ success: boolean; business: Business }>(`/businesses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  updateBusinessStatus: (id: string, data: { status?: Business['status']; verified?: boolean; featured?: boolean }) =>
    fetchApi<{ success: boolean; business: Business }>(`/businesses/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    }),
  deleteBusiness: (id: string) =>
    fetchApi<{ success: boolean }>(`/businesses/${id}`, { method: 'DELETE' }),

  // Categories
  getCategories: () => fetchApi<Category[]>('/categories'),
  createCategory: (data: Partial<Category>) =>
    fetchApi<{ success: boolean; category: Category }>('/categories', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  updateCategory: (id: string, data: Partial<Category>) =>
    fetchApi<{ success: boolean; category: Category }>(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  deleteCategory: (id: string) =>
    fetchApi<{ success: boolean }>(`/categories/${id}`, { method: 'DELETE' }),

  // Orders
  getOrders: (params?: { role?: string; customerId?: string; status?: string }) => {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== '') query.append(k, v);
      });
    }
    const qStr = query.toString();
    return fetchApi<Order[]>(`/orders${qStr ? `?${qStr}` : ''}`);
  },
  createOrder: (data: {
    productId: string;
    quantity: number;
    selectedVariants?: Record<string, string>;
    deliveryDistrict?: string;
    deliveryAddress?: string;
    notes?: string;
    customerName?: string;
    customerPhone?: string;
    customerEmail?: string;
    contactMethodPreference?: 'phone' | 'whatsapp' | 'email';
    paymentMethod?: PaymentMethod;
    paymentPhone?: string;
    paymentStatus?: PaymentStatus;
    transactionRef?: string;
    paymentScreenshot?: string;
  }) =>
    fetchApi<{ success: boolean; order: Order }>('/orders', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  updateOrderStatus: (id: string, status: Order['status']) =>
    fetchApi<{ success: boolean; order: Order }>(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    }),

  // Admin Dashboard & Reports
  getDashboardData: () =>
    fetchApi<{
      kpis: {
        totalProducts: number;
        totalBusinesses: number;
        totalUsers: number;
        totalCategories: number;
        totalOrders: number;
        pendingOrders: number;
        verifiedBusinesses: number;
        verifiedProducts: number;
        pendingProductApprovals: number;
        pendingBusinessVerifications: number;
        totalGMV: number;
      };
      categoryStats: { name: string; fullName: string; products: number; views: number }[];
      locationStats: { district: string; count: number }[];
      recentOrdersTrend: { day: string; orders: number; volume: number }[];
      recentActivities: ActivityLog[];
      topProducts: Product[];
    }>('/admin/dashboard'),
  getActivityLogs: () => fetchApi<ActivityLog[]>('/admin/activity-logs'),
  getNotifications: () => fetchApi<AdminNotification[]>('/admin/notifications'),
  markNotificationRead: (id: string) =>
    fetchApi<{ success: boolean }>(`/admin/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () =>
    fetchApi<{ success: boolean }>('/admin/notifications/mark-all-read', { method: 'POST' }),
  getReports: (period?: string) =>
    fetchApi<{
      period: string;
      totalRevenue: number;
      totalOrders: number;
      averageOrderValue: number;
      mostViewedProducts: Product[];
      mostOrderedProducts: Product[];
      topBusinesses: Business[];
      popularCategories: Category[];
      userGrowth: { month: string; customers: number; businesses: number }[];
    }>(`/admin/reports?period=${period || 'month'}`),
  getSettings: () => fetchApi<SiteSettings>('/admin/settings'),
  updateSettings: (data: Partial<SiteSettings>) =>
    fetchApi<{ success: boolean; settings: SiteSettings }>('/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  getSqlExport: () =>
    fetchApi<{
      schemaSql: string;
      seedSql: string;
      engine: string;
      tables: string[];
    }>('/database/export-sql'),
  getLocations: () =>
    fetchApi<{ province: string; districts: string[] }[]>('/locations')
};
