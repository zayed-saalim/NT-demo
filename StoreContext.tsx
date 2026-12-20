import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AbandonedCheckout,
  CartItem,
  Category,
  Coupon,
  CustomerRecord,
  DeliveryZone,
  LandingPage,
  Order,
  OrderStatus,
  PermissionResource,
  Product,
  ResourcePermission,
  RoleDefinition,
  SecurityState,
  SiteSettings,
  StoreRoute,
  TrackingConfig,
  TrackingEventLog,
  TrackingEventName,
} from '../types/store';
import {
  INITIAL_ABANDONED,
  INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_CUSTOMERS,
  INITIAL_DELIVERY_ZONES,
  INITIAL_LANDING_PAGES,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_ROLES,
  INITIAL_SECURITY_STATE,
  INITIAL_SITE_SETTINGS,
  INITIAL_TRACKING_CONFIG,
  INITIAL_TRACKING_LOGS,
} from '../data/seedData';

const STORAGE_KEY = 'neo_trendz_demo_state_v1';

interface ToastMessage {
  id: string;
  text: string;
  tone?: 'neutral' | 'success' | 'warning';
}

interface PersistedState {
  products: Product[];
  categories: Category[];
  orders: Order[];
  customers: CustomerRecord[];
  abandonedCheckouts: AbandonedCheckout[];
  deliveryZones: DeliveryZone[];
  coupons: Coupon[];
  landingPages: LandingPage[];
  roles: RoleDefinition[];
  activeRoleId: string;
  trackingConfig: TrackingConfig;
  trackingLogs: TrackingEventLog[];
  siteSettings: SiteSettings;
  securityState: SecurityState;
  cart: CartItem[];
}

function loadInitialState(): PersistedState {
  const defaults: PersistedState = {
    products: INITIAL_PRODUCTS,
    categories: INITIAL_CATEGORIES,
    orders: INITIAL_ORDERS,
    customers: INITIAL_CUSTOMERS,
    abandonedCheckouts: INITIAL_ABANDONED,
    deliveryZones: INITIAL_DELIVERY_ZONES,
    coupons: INITIAL_COUPONS,
    landingPages: INITIAL_LANDING_PAGES,
    roles: INITIAL_ROLES,
    activeRoleId: INITIAL_ROLES[0].id,
    trackingConfig: INITIAL_TRACKING_CONFIG,
    trackingLogs: INITIAL_TRACKING_LOGS,
    siteSettings: INITIAL_SITE_SETTINGS,
    securityState: INITIAL_SECURITY_STATE,
    cart: [],
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...defaults,
      ...parsed,
    };
  } catch {
    return defaults;
  }
}

interface StoreContextValue extends PersistedState {
  route: StoreRoute;
  navigate: (next: StoreRoute) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  notify: (text: string, tone?: 'neutral' | 'success' | 'warning') => void;
  dismissToast: (id: string) => void;
  activeRole: RoleDefinition;
  setActiveRoleId: (roleId: string) => void;
  can: (resource: PermissionResource, action: keyof ResourcePermission) => boolean;
  logEvent: (event: TrackingEventName, source: string, detail: string, value?: number) => void;
  addToCart: (item: Omit<CartItem, 'key'>) => void;
  updateCartQty: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  getDeliveryForDistrict: (district: string) => { zoneLabel: string; charge: number; estimatedDays: string };
  allDistricts: string[];
  placeOrder: (order: Omit<Order, 'id' | 'createdAt' | 'status'>) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateOrderMeta: (orderId: string, patch: Partial<Order>) => void;
  saveProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  saveCategory: (category: Category) => void;
  deleteCategory: (categoryId: string) => void;
  saveLandingPage: (page: LandingPage) => void;
  deleteLandingPage: (pageId: string) => void;
  saveDeliveryZones: (zones: DeliveryZone[]) => void;
  saveCoupon: (coupon: Coupon) => void;
  deleteCoupon: (couponId: string) => void;
  updateAbandonedStatus: (id: string, status: AbandonedCheckout['recoveryStatus']) => void;
  saveRole: (role: RoleDefinition) => void;
  updateTrackingConfig: (config: TrackingConfig) => void;
  updateSiteSettings: (settings: SiteSettings) => void;
  updateSecurityState: (next: SecurityState) => void;
  addSecurityLog: (action: string, severity?: 'Info' | 'Warning') => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [route, setRoute] = useState<StoreRoute>({ page: 'home' });
  const [cartOpen, setCartOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [state]);

  const notify = useCallback((text: string, tone: 'neutral' | 'success' | 'warning' = 'neutral') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const logEvent = useCallback((event: TrackingEventName, source: string, detail: string, value?: number) => {
    const entry: TrackingEventLog = {
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      event,
      timestamp: new Date().toISOString(),
      source,
      detail,
      value,
      channel: 'Browser + Server (Simulated)',
    };
    setState((prev) => ({
      ...prev,
      trackingLogs: [entry, ...prev.trackingLogs].slice(0, 60),
    }));
  }, []);

  const navigate = useCallback(
    (next: StoreRoute) => {
      setRoute(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (next.page !== 'admin') {
        const label =
          next.page === 'home'
            ? 'Homepage'
            : next.page === 'shop'
            ? `Shop / ${next.categorySlug || 'All'}`
            : next.page === 'product'
            ? `Product / ${next.productId}`
            : next.page === 'landing'
            ? `Landing / ${next.slug}`
            : next.page;
        logEvent('PageView', label, 'Storefront navigation (demo)');
      }
    },
    [logEvent]
  );

  const activeRole = useMemo(
    () => state.roles.find((r) => r.id === state.activeRoleId) || state.roles[0],
    [state.roles, state.activeRoleId]
  );

  const can = useCallback(
    (resource: PermissionResource, action: keyof ResourcePermission) => {
      return Boolean(activeRole?.permissions?.[resource]?.[action]);
    },
    [activeRole]
  );

  const setActiveRoleId = useCallback(
    (roleId: string) => {
      const target = state.roles.find((r) => r.id === roleId);
      setState((prev) => ({ ...prev, activeRoleId: roleId }));
      if (target) {
        notify(`Switched active admin role to ${target.name}`, 'neutral');
      }
    },
    [state.roles, notify]
  );

  const addSecurityLog = useCallback(
    (action: string, severity: 'Info' | 'Warning' = 'Info') => {
      setState((prev) => ({
        ...prev,
        securityState: {
          ...prev.securityState,
          activityLogs: [
            {
              id: `log-${Date.now()}`,
              actor: activeRole?.name || 'Admin',
              action,
              timestamp: new Date().toISOString(),
              ipMasked: '198.51.100.••',
              severity,
            },
            ...prev.securityState.activityLogs,
          ].slice(0, 40),
        },
      }));
    },
    [activeRole]
  );

  const addToCart = useCallback(
    (item: Omit<CartItem, 'key'>) => {
      const key = `${item.productId}::${item.colorName || 'default'}::${item.size || 'default'}::${item.isUpsell ? 'upsell' : 'std'}`;
      setState((prev) => {
        const existing = prev.cart.find((c) => c.key === key);
        const nextCart = existing
          ? prev.cart.map((c) => (c.key === key ? { ...c, quantity: c.quantity + item.quantity } : c))
          : [...prev.cart, { ...item, key }];
        return { ...prev, cart: nextCart };
      });
      const product = state.products.find((p) => p.id === item.productId);
      logEvent(
        'AddToCart',
        product?.name || item.productId,
        `Qty ${item.quantity}${item.colorName ? ` · ${item.colorName}` : ''}`,
        item.unitPrice * item.quantity
      );
      notify(`Added ${product?.name || 'item'} to bag`, 'success');
    },
    [state.products, logEvent, notify]
  );

  const updateCartQty = useCallback((key: string, quantity: number) => {
    setState((prev) => ({
      ...prev,
      cart:
        quantity <= 0
          ? prev.cart.filter((c) => c.key !== key)
          : prev.cart.map((c) => (c.key === key ? { ...c, quantity } : c)),
    }));
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.key !== key),
    }));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
  }, []);

  const allDistricts = useMemo(() => {
    const list: string[] = [];
    for (const z of state.deliveryZones) {
      for (const d of z.districts) {
        if (!list.includes(d)) list.push(d);
      }
    }
    return list;
  }, [state.deliveryZones]);

  const getDeliveryForDistrict = useCallback(
    (district: string) => {
      const normalized = district.trim().toLowerCase();
      for (const zone of state.deliveryZones) {
        if (zone.districts.some((d) => d.trim().toLowerCase() === normalized)) {
          return {
            zoneLabel: zone.label,
            charge: zone.charge,
            estimatedDays: zone.estimatedDays,
          };
        }
      }
      const fallback = state.deliveryZones[state.deliveryZones.length - 1];
      return {
        zoneLabel: fallback?.label || 'Outside Dhaka',
        charge: fallback?.charge ?? 120,
        estimatedDays: fallback?.estimatedDays || '3–5 Days',
      };
    },
    [state.deliveryZones]
  );

  const placeOrder = useCallback(
    (orderData: Omit<Order, 'id' | 'createdAt' | 'status'>): Order => {
      const nextNum = 1091 + state.orders.length;
      const newOrder: Order = {
        ...orderData,
        id: `NT-2026-${nextNum}`,
        createdAt: new Date().toISOString(),
        status: 'Pending',
        courierName: 'Unassigned',
        smsSent: false,
        emailSent: false,
      };

      setState((prev) => {
        // Increment coupon usage if applied
        const nextCoupons = orderData.couponCode
          ? prev.coupons.map((c) =>
              c.code.toUpperCase() === orderData.couponCode?.toUpperCase()
                ? { ...c, usageCount: c.usageCount + 1 }
                : c
            )
          : prev.coupons;

        // Add or update synthetic customer record
        const existingCustomer = prev.customers.find((c) => c.phone === orderData.phone);
        const nextCustomers = existingCustomer
          ? prev.customers.map((c) =>
              c.phone === orderData.phone
                ? {
                    ...c,
                    totalOrders: c.totalOrders + 1,
                    totalSpent: c.totalSpent + orderData.totalAmount,
                    lastOrderDate: new Date().toISOString().slice(0, 10),
                  }
                : c
            )
          : [
              {
                id: `cust-${Date.now()}`,
                name: orderData.customerName,
                phone: orderData.phone,
                email: `${orderData.customerName.toLowerCase().replace(/[^a-z]/g, '') || 'demo'}@example.com`,
                district: orderData.district,
                joinedAt: new Date().toISOString().slice(0, 10),
                totalOrders: 1,
                totalSpent: orderData.totalAmount,
                lastOrderDate: new Date().toISOString().slice(0, 10),
              },
              ...prev.customers,
            ];

        return {
          ...prev,
          orders: [newOrder, ...prev.orders],
          coupons: nextCoupons,
          customers: nextCustomers,
        };
      });

      logEvent('Purchase', `Order #${newOrder.id}`, `${newOrder.items.length} item(s) · ${newOrder.district} (COD)`, newOrder.totalAmount);
      return newOrder;
    },
    [state.orders.length, logEvent]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
      }));
      addSecurityLog(`Updated order ${orderId} status to ${status}`);
      notify(`Order ${orderId} marked as ${status}`, 'success');
    },
    [addSecurityLog, notify]
  );

  const updateOrderMeta = useCallback((orderId: string, patch: Partial<Order>) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, ...patch } : o)),
    }));
  }, []);

  const saveProduct = useCallback(
    (product: Product) => {
      setState((prev) => {
        const exists = prev.products.some((p) => p.id === product.id);
        return {
          ...prev,
          products: exists
            ? prev.products.map((p) => (p.id === product.id ? product : p))
            : [...prev.products, product],
        };
      });
      addSecurityLog(`Saved product: ${product.name}`);
      notify(`Saved "${product.name}" — storefront updated`, 'success');
    },
    [addSecurityLog, notify]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== productId),
      }));
      addSecurityLog(`Deleted product ${productId}`, 'Warning');
      notify('Product removed from catalog', 'warning');
    },
    [addSecurityLog, notify]
  );

  const saveCategory = useCallback(
    (category: Category) => {
      setState((prev) => {
        const exists = prev.categories.some((c) => c.id === category.id);
        return {
          ...prev,
          categories: exists
            ? prev.categories.map((c) => (c.id === category.id ? category : c))
            : [...prev.categories, category],
        };
      });
      addSecurityLog(`Saved category: ${category.name}`);
      notify(`Category "${category.name}" saved`, 'success');
    },
    [addSecurityLog, notify]
  );

  const deleteCategory = useCallback(
    (categoryId: string) => {
      setState((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== categoryId),
      }));
      addSecurityLog(`Deleted category ${categoryId}`, 'Warning');
      notify('Category deleted', 'warning');
    },
    [addSecurityLog, notify]
  );

  const saveLandingPage = useCallback(
    (page: LandingPage) => {
      setState((prev) => {
        const exists = prev.landingPages.some((p) => p.id === page.id);
        return {
          ...prev,
          landingPages: exists
            ? prev.landingPages.map((p) => (p.id === page.id ? page : p))
            : [page, ...prev.landingPages],
        };
      });
      addSecurityLog(`Saved landing page: /${page.slug} (${page.status})`);
      notify(`Landing page "/${page.slug}" saved`, 'success');
    },
    [addSecurityLog, notify]
  );

  const deleteLandingPage = useCallback(
    (pageId: string) => {
      setState((prev) => ({
        ...prev,
        landingPages: prev.landingPages.filter((p) => p.id !== pageId),
      }));
      addSecurityLog(`Deleted landing page ${pageId}`, 'Warning');
      notify('Landing page deleted', 'warning');
    },
    [addSecurityLog, notify]
  );

  const saveDeliveryZones = useCallback(
    (zones: DeliveryZone[]) => {
      setState((prev) => ({ ...prev, deliveryZones: zones }));
      addSecurityLog('Updated delivery zone charges');
      notify('Delivery rates updated across checkout', 'success');
    },
    [addSecurityLog, notify]
  );

  const saveCoupon = useCallback(
    (coupon: Coupon) => {
      setState((prev) => {
        const exists = prev.coupons.some((c) => c.id === coupon.id);
        return {
          ...prev,
          coupons: exists
            ? prev.coupons.map((c) => (c.id === coupon.id ? coupon : c))
            : [coupon, ...prev.coupons],
        };
      });
      addSecurityLog(`Saved coupon code: ${coupon.code}`);
      notify(`Coupon ${coupon.code} saved`, 'success');
    },
    [addSecurityLog, notify]
  );

  const deleteCoupon = useCallback(
    (couponId: string) => {
      setState((prev) => ({
        ...prev,
        coupons: prev.coupons.filter((c) => c.id !== couponId),
      }));
      notify('Coupon removed', 'warning');
    },
    [notify]
  );

  const updateAbandonedStatus = useCallback(
    (id: string, status: AbandonedCheckout['recoveryStatus']) => {
      setState((prev) => ({
        ...prev,
        abandonedCheckouts: prev.abandonedCheckouts.map((a) =>
          a.id === id ? { ...a, recoveryStatus: status } : a
        ),
      }));
      notify(`Recovery status set to "${status}" (simulated)`, 'success');
    },
    [notify]
  );

  const saveRole = useCallback(
    (role: RoleDefinition) => {
      setState((prev) => ({
        ...prev,
        roles: prev.roles.map((r) => (r.id === role.id ? role : r)),
      }));
      addSecurityLog(`Updated permissions for role: ${role.name}`);
      notify(`Permissions updated for ${role.name}`, 'success');
    },
    [addSecurityLog, notify]
  );

  const updateTrackingConfig = useCallback(
    (config: TrackingConfig) => {
      setState((prev) => ({ ...prev, trackingConfig: config }));
      addSecurityLog('Updated tracking configuration (simulation)');
      notify('Tracking settings saved (demo mode — no external calls)', 'success');
    },
    [addSecurityLog, notify]
  );

  const updateSiteSettings = useCallback(
    (settings: SiteSettings) => {
      setState((prev) => ({ ...prev, siteSettings: settings }));
      addSecurityLog('Updated website content & footer settings');
      notify('Storefront content updated', 'success');
    },
    [addSecurityLog, notify]
  );

  const updateSecurityState = useCallback(
    (next: SecurityState) => {
      setState((prev) => ({ ...prev, securityState: next }));
    },
    []
  );

  const resetDemoData = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState({
      products: INITIAL_PRODUCTS,
      categories: INITIAL_CATEGORIES,
      orders: INITIAL_ORDERS,
      customers: INITIAL_CUSTOMERS,
      abandonedCheckouts: INITIAL_ABANDONED,
      deliveryZones: INITIAL_DELIVERY_ZONES,
      coupons: INITIAL_COUPONS,
      landingPages: INITIAL_LANDING_PAGES,
      roles: INITIAL_ROLES,
      activeRoleId: INITIAL_ROLES[0].id,
      trackingConfig: INITIAL_TRACKING_CONFIG,
      trackingLogs: INITIAL_TRACKING_LOGS,
      siteSettings: INITIAL_SITE_SETTINGS,
      securityState: INITIAL_SECURITY_STATE,
      cart: [],
    });
    notify('Demo database reset to default sample state', 'neutral');
  }, [notify]);

  const value = useMemo<StoreContextValue>(
    () => ({
      ...state,
      route,
      navigate,
      cartOpen,
      setCartOpen,
      toasts,
      notify,
      dismissToast,
      activeRole,
      setActiveRoleId,
      can,
      logEvent,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      getDeliveryForDistrict,
      allDistricts,
      placeOrder,
      updateOrderStatus,
      updateOrderMeta,
      saveProduct,
      deleteProduct,
      saveCategory,
      deleteCategory,
      saveLandingPage,
      deleteLandingPage,
      saveDeliveryZones,
      saveCoupon,
      deleteCoupon,
      updateAbandonedStatus,
      saveRole,
      updateTrackingConfig,
      updateSiteSettings,
      updateSecurityState,
      addSecurityLog,
      resetDemoData,
    }),
    [
      state,
      route,
      navigate,
      cartOpen,
      toasts,
      notify,
      dismissToast,
      activeRole,
      setActiveRoleId,
      can,
      logEvent,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      getDeliveryForDistrict,
      allDistricts,
      placeOrder,
      updateOrderStatus,
      updateOrderMeta,
      saveProduct,
      deleteProduct,
      saveCategory,
      deleteCategory,
      saveLandingPage,
      deleteLandingPage,
      saveDeliveryZones,
      saveCoupon,
      deleteCoupon,
      updateAbandonedStatus,
      saveRole,
      updateTrackingConfig,
      updateSiteSettings,
      updateSecurityState,
      addSecurityLog,
      resetDemoData,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
