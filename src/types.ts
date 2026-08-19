export type UserRole = 'super_admin' | 'admin' | 'business_owner' | 'customer';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  location: string;
  avatar: string;
  status: 'active' | 'disabled';
  businessId?: string;
  createdAt: string;
}

export interface Business {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  logo: string;
  coverImage: string;
  description: string;
  category: string;
  location: string;
  district: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  whatsapp?: string;
  openingHours: string;
  verified: boolean;
  featured: boolean;
  status: 'approved' | 'pending' | 'rejected' | 'suspended';
  rating: number;
  reviewsCount: number;
  ownerId?: string;
  foundedYear?: number;
  employeesCount?: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  iconName: string;
  description: string;
  image: string;
  featured: boolean;
  itemCount: number;
}

export type ProductAvailability = 'in_stock' | 'made_to_order' | 'out_of_stock' | 'pre_order';
export type ProductStatus = 'approved' | 'pending' | 'rejected' | 'hidden';

export interface ProductVariant {
  id: string;
  name: string;
  type: 'size' | 'color' | 'weight' | 'storage' | 'model_trim' | 'material';
  options: string[];
  priceModifier?: number;
}

export interface ProductSpecifications {
  [key: string]: string | number | boolean | undefined;
  // Specific potential specs
  material?: string;
  originDistrict?: string;
  weight?: string;
  volume?: string;
  dimensions?: string;
  warranty?: string;
  // Vehicle specific
  year?: number;
  mileage?: string;
  fuelType?: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
  transmission?: 'Automatic' | 'Manual';
  condition?: 'Brand New' | 'Locally Assembled' | 'Excellent Used' | 'Good Used';
  color?: string;
  engineCapacity?: string;
  // Tech specific
  storage?: string;
  ram?: string;
  batteryLife?: string;
  // Food specific
  ingredients?: string;
  certifications?: string;
  expiryMonths?: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  businessId: string;
  businessName: string;
  businessLogo?: string;
  categoryId: string;
  categoryName: string;
  brand: string;
  model?: string;
  price: number;
  originalPrice?: number;
  currency: string;
  description: string;
  shortDescription: string;
  specifications: ProductSpecifications;
  location: string;
  district: string;
  availability: ProductAvailability;
  stockQuantity: number;
  verifiedMadeInRwanda: boolean;
  featured: boolean;
  popular: boolean;
  views: number;
  likesCount: number;
  ordersCount: number;
  images: string[];
  variants: ProductVariant[];
  status: ProductStatus;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  selectedVariants?: Record<string, string>;
}

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'ready' | 'delivered' | 'cancelled';
export type PaymentMethod = 'mtn_momo' | 'airtel_money' | 'bk_quick' | 'card' | 'cash_on_delivery';
export type PaymentStatus = 'paid' | 'pending' | 'pay_on_delivery';

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryDistrict: string;
  deliveryAddress: string;
  businessId: string;
  businessName: string;
  items: OrderItem[];
  totalAmount: number;
  currency: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentPhone?: string;
  transactionRef?: string;
  paymentScreenshot?: string;
  notes?: string;
  contactMethodPreference: 'phone' | 'whatsapp' | 'email';
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  description: string;
  entityType: 'product' | 'business' | 'order' | 'user' | 'category' | 'system';
  entityId?: string;
  timestamp: string;
}

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  type: 'order' | 'business_verification' | 'product_approval' | 'user_reg' | 'report';
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  socials: {
    instagram: string;
    x: string;
    facebook: string;
    tiktok: string;
    linkedin: string;
  };
  enablePublicOrdering: boolean;
  requireProductApproval: boolean;
  requireBusinessVerification: boolean;
  highlightBannerText: string;
  defaultCurrency: string;
}
