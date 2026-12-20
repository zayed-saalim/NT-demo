import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { StoreHeader } from './components/store/StoreHeader';
import { StoreFooter } from './components/store/StoreFooter';
import { CartDrawer } from './components/store/CartDrawer';
import { HomePage } from './components/store/HomePage';
import { CategoryPage } from './components/store/CategoryPage';
import { ProductDetailPage } from './components/store/ProductDetailPage';
import { LandingPageView } from './components/store/LandingPageView';
import { GlobalCheckout } from './components/store/GlobalCheckout';
import { ThankYouPage } from './components/store/ThankYouPage';
import { TrackOrderPage } from './components/store/TrackOrderPage';
import { AboutPage, CartPage, ContactPage, PolicyPage } from './components/store/StaticPages';
import { AdminLayout } from './components/admin/AdminLayout';
import { OverviewTab } from './components/admin/OverviewTab';
import { ProductsTab } from './components/admin/ProductsTab';
import { CategoriesTab } from './components/admin/CategoriesTab';
import { LandingPagesTab } from './components/admin/LandingPagesTab';
import { OrdersTab } from './components/admin/OrdersTab';
import { CustomersTab } from './components/admin/CustomersTab';
import { DeliveryTab } from './components/admin/DeliveryTab';
import { CouponsTab } from './components/admin/CouponsTab';
import { AnalyticsTab } from './components/admin/AnalyticsTab';
import { RolesTab } from './components/admin/RolesTab';
import { TrackingTab } from './components/admin/TrackingTab';
import { WebsiteTab } from './components/admin/WebsiteTab';
import { SecurityTab } from './components/admin/SecurityTab';
import { ToastStack } from './components/ui/ToastStack';
import { PermissionResource } from './types/store';

const AppRouter: React.FC = () => {
  const { route, navigate } = useStore();

  if (route.page === 'admin') {
    const activeTab: PermissionResource = route.tab || 'overview';
    const setTab = (tab: PermissionResource) => navigate({ page: 'admin', tab });

    const renderAdminContent = () => {
      switch (activeTab) {
        case 'overview':
          return <OverviewTab onNavigateTab={setTab} />;
        case 'products':
          return <ProductsTab />;
        case 'categories':
          return <CategoriesTab />;
        case 'landing_pages':
          return <LandingPagesTab />;
        case 'orders':
          return <OrdersTab />;
        case 'customers':
          return <CustomersTab />;
        case 'delivery':
          return <DeliveryTab />;
        case 'coupons':
          return <CouponsTab />;
        case 'analytics':
          return <AnalyticsTab />;
        case 'roles':
          return <RolesTab />;
        case 'tracking':
          return <TrackingTab />;
        case 'website':
          return <WebsiteTab />;
        case 'security':
          return <SecurityTab />;
        default:
          return <OverviewTab onNavigateTab={setTab} />;
      }
    };

    return (
      <>
        <AdminLayout activeTab={activeTab} onSelectTab={setTab}>
          {renderAdminContent()}
        </AdminLayout>
        <ToastStack />
      </>
    );
  }

  const renderStorePage = () => {
    switch (route.page) {
      case 'home':
        return <HomePage />;
      case 'shop':
        return <CategoryPage categorySlug={route.categorySlug} />;
      case 'product':
        return <ProductDetailPage productId={route.productId} />;
      case 'landing':
        return <LandingPageView slug={route.slug} preview={route.preview} />;
      case 'cart':
        return <CartPage />;
      case 'checkout':
        return (
          <div className="bg-[#F4F5F6] py-12 min-h-[70vh]">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
              <div>
                <p className="text-xs font-medium text-[#2864F0]">Global Checkout System</p>
                <h1 className="font-display font-bold text-3xl tracking-tight text-[#17191D]">
                  Complete Your Order
                </h1>
              </div>
              <GlobalCheckout sourceLabel="Cart Checkout" />
            </div>
          </div>
        );
      case 'track_order':
        return <TrackOrderPage />;
      case 'thank_you':
        return <ThankYouPage orderId={route.orderId} />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'privacy':
        return <PolicyPage policyKey="privacy" title="Privacy Policy" />;
      case 'terms':
        return <PolicyPage policyKey="terms" title="Terms & Conditions" />;
      case 'data_protection':
        return <PolicyPage policyKey="dataProtection" title="Customer Data Protection" />;
      case 'refund':
        return <PolicyPage policyKey="refund" title="Return & Refund Policy" />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F6] text-[#17191D]">
      <StoreHeader />
      <main className="flex-1">{renderStorePage()}</main>
      <StoreFooter />
      <CartDrawer />
      <ToastStack />
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppRouter />
    </StoreProvider>
  );
}
