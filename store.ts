export type ProductBadge = 'New' | 'Best Seller' | 'Featured' | 'Limited' | '';

export type UpsellOfferType = 'none' | 'free_delivery' | 'percent_discount' | 'buy2_get1';

export interface ColorVariant {
  id: string;
  name: string;
  hex: string;
  image: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductSEO {
  title: string;
  description: string;
  slug: string;
  shareImage: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  manualOrder: number;
  badge?: ProductBadge;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  images: string[];
  videoUrl?: string;
  colorVariants: ColorVariant[];
  sizes: string[];
  specs: ProductSpec[];
  upsellProductId: string | 'none';
  upsellOfferType: UpsellOfferType;
  upsellDiscountPercent: number;
  suggestedProductIds: string[];
  seo: ProductSEO;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  displayOrder: number;
  visible: boolean;
}

export interface CartItem {
  key: string;
  productId: string;
  quantity: number;
  colorName?: string;
  size?: string;
  unitPrice: number;
  isUpsell?: boolean;
  upsellOfferType?: UpsellOfferType;
  upsellDiscountPercent?: number;
}

export type OrderStatus = 'Pending' | 'Confirmed' | 'Delivered' | 'Cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  colorName?: string;
  size?: string;
  isUpsell?: boolean;
  discountApplied?: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  district: string;
  zoneLabel: string;
  notes?: string;
  paymentMethod: 'Cash on Delivery';
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  deliveryCharge: number;
  totalAmount: number;
  couponCode?: string;
  status: OrderStatus;
  source: string;
  courierName?: string;
  trackingCode?: string;
  smsSent?: boolean;
  emailSent?: boolean;
}

export interface CustomerRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  district: string;
  joinedAt: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string;
}

export interface AbandonedCheckout {
  id: string;
  customerName: string;
  phone: string;
  district: string;
  productSummary: string;
  cartValue: number;
  abandonedAt: string;
  recoveryStatus: 'Pending' | 'SMS Simulated' | 'Recovered';
}

export interface DeliveryZone {
  id: string;
  label: string;
  charge: number;
  estimatedDays: string;
  districts: string[];
}

export type CouponType = 'percent' | 'fixed' | 'free_delivery';

export interface Coupon {
  id: string;
  code: string;
  description: string;
  type: CouponType;
  value: number;
  minPurchase: number;
  expiresAt: string;
  active: boolean;
  usageCount: number;
}

export type LandingSectionType = 'hero' | 'features' | 'gallery' | 'testimonial' | 'faq' | 'checkout_banner';

export interface LandingSection {
  id: string;
  type: LandingSectionType;
  heading: string;
  subheading: string;
  body: string;
  ctaText?: string;
  image?: string;
  items?: Array<{ title: string; text: string }>;
  background: 'light' | 'dark' | 'cloud';
}

export interface LandingPage {
  id: string;
  title: string;
  slug: string;
  status: 'Published' | 'Draft';
  mode: 'visual' | 'html';
  featuredProductId: string;
  updatedAt: string;
  seoTitle: string;
  seoDescription: string;
  sections: LandingSection[];
  rawHtml: string;
}

export type PermissionResource =
  | 'overview'
  | 'products'
  | 'categories'
  | 'landing_pages'
  | 'orders'
  | 'customers'
  | 'delivery'
  | 'coupons'
  | 'analytics'
  | 'roles'
  | 'tracking'
  | 'website'
  | 'security';

export interface ResourcePermission {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

export interface RoleDefinition {
  id: string;
  name: string;
  description: string;
  permissions: Record<PermissionResource, ResourcePermission>;
}

export type TrackingEventName =
  | 'PageView'
  | 'ViewContent'
  | 'AddToCart'
  | 'InitiateCheckout'
  | 'AddPaymentInfo'
  | 'Purchase';

export interface TrackingConfig {
  metaPixelId: string;
  ga4MeasurementId: string;
  gtmContainerId: string;
  metaCapiEnabled: boolean;
  metaCapiTokenMasked: string;
  serverSideEndpoint: string;
  serverSideEnabled: boolean;
}

export interface TrackingEventLog {
  id: string;
  event: TrackingEventName;
  timestamp: string;
  source: string;
  value?: number;
  detail: string;
  channel: 'Browser + Server (Simulated)';
}

export interface PolicyContent {
  privacy: string;
  terms: string;
  dataProtection: string;
  refund: string;
}

export interface SiteSettings {
  announcementText: string;
  announcementVisible: boolean;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroImage: string;
  brandStoryTitle: string;
  brandStoryBody: string;
  aboutMission: string;
  footerTagline: string;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  officeAddress: string;
  socialLinks: {
    facebook: string;
    instagram: string;
    youtube: string;
    tiktok: string;
    whatsapp: string;
  };
  policies: PolicyContent;
}

export interface SecurityBlockEntry {
  id: string;
  type: 'IP' | 'Phone';
  value: string;
  reason: string;
  blockedAt: string;
}

export interface SecurityLogEntry {
  id: string;
  actor: string;
  action: string;
  timestamp: string;
  ipMasked: string;
  severity: 'Info' | 'Warning';
}

export interface SecurityState {
  twoFactorEnabled: boolean;
  maxLoginAttempts: number;
  lockoutMinutes: number;
  sslEnabled: boolean;
  firewallEnabled: boolean;
  spamProtectionEnabled: boolean;
  lastBackupAt: string;
  backupSchedule: string;
  blocklist: SecurityBlockEntry[];
  activityLogs: SecurityLogEntry[];
}

export type StoreRoute =
  | { page: 'home' }
  | { page: 'shop'; categorySlug?: string }
  | { page: 'product'; productId: string }
  | { page: 'landing'; slug: string; preview?: boolean }
  | { page: 'cart' }
  | { page: 'checkout' }
  | { page: 'track_order' }
  | { page: 'thank_you'; orderId: string }
  | { page: 'about' }
  | { page: 'contact' }
  | { page: 'privacy' }
  | { page: 'terms' }
  | { page: 'data_protection' }
  | { page: 'refund' }
  | { page: 'admin'; tab?: PermissionResource };
