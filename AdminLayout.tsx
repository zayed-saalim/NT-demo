import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  ExternalLink,
  FolderTree,
  Globe,
  LayoutDashboard,
  LayoutTemplate,
  Lock,
  Menu,
  Package,
  RotateCcw,
  Shield,
  ShoppingCart,
  Ticket,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { PermissionResource } from '../../types/store';
import { useStore } from '../../context/StoreContext';
import { NeoLogoMark } from '../ui/BrandIcons';

interface AdminLayoutProps {
  activeTab: PermissionResource;
  onSelectTab: (tab: PermissionResource) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: PermissionResource; label: string; group: string; icon: React.ReactNode }> = [
  { id: 'overview', label: 'Overview', group: 'Workspace', icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'analytics', label: 'Reports & Analytics', group: 'Workspace', icon: <BarChart3 className="w-4 h-4" /> },
  { id: 'products', label: 'Products', group: 'Catalog', icon: <Package className="w-4 h-4" /> },
  { id: 'categories', label: 'Categories', group: 'Catalog', icon: <FolderTree className="w-4 h-4" /> },
  { id: 'landing_pages', label: 'Landing Pages', group: 'Catalog', icon: <LayoutTemplate className="w-4 h-4" /> },
  { id: 'orders', label: 'Orders', group: 'Sales', icon: <ShoppingCart className="w-4 h-4" /> },
  { id: 'customers', label: 'Customers', group: 'Sales', icon: <Users className="w-4 h-4" /> },
  { id: 'delivery', label: 'Delivery Charges', group: 'Sales', icon: <Truck className="w-4 h-4" /> },
  { id: 'coupons', label: 'Coupons & Offers', group: 'Sales', icon: <Ticket className="w-4 h-4" /> },
  { id: 'website', label: 'Website & Footer', group: 'Settings', icon: <Globe className="w-4 h-4" /> },
  { id: 'tracking', label: 'Tracking & Events', group: 'Settings', icon: <Activity className="w-4 h-4" /> },
  { id: 'roles', label: 'Roles & Permissions', group: 'Settings', icon: <Lock className="w-4 h-4" /> },
  { id: 'security', label: 'Security & Privacy', group: 'Settings', icon: <Shield className="w-4 h-4" /> },
];

export const AdminLayout: React.FC<AdminLayoutProps> = ({ activeTab, onSelectTab, children }) => {
  const { navigate, roles, activeRole, setActiveRoleId, can, resetDemoData } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];
  const groups = ['Workspace', 'Catalog', 'Sales', 'Settings'];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 border-b border-[#2A2E35] flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate({ page: 'home' })}
          className="flex items-center gap-2.5 text-white font-display font-bold text-base tracking-tight cursor-pointer"
        >
          <NeoLogoMark className="w-5 h-5 text-white" />
          <span>NEO TRENDZ</span>
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-[#AEB5BF] hover:text-white cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {groups.map((group) => {
          const items = NAV_ITEMS.filter((n) => n.group === group);
          return (
            <div key={group} className="space-y-1">
              <p className="px-3 text-[11px] font-medium text-[#7B8390] tracking-wide mb-1.5">
                {group}
              </p>
              {items.map((item) => {
                const allowed = can(item.id, 'view');
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#2864F0] text-white'
                        : allowed
                        ? 'text-[#C8CDD5] hover:bg-[#23272E] hover:text-white'
                        : 'text-[#636A76] hover:bg-[#1E2228]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {!allowed && <Lock className="w-3 h-3 shrink-0 opacity-60" />}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#2A2E35] space-y-2">
        <button
          type="button"
          onClick={() => navigate({ page: 'home' })}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#23272E] text-white text-xs font-medium hover:bg-[#30343B] transition-colors cursor-pointer"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>View Storefront</span>
        </button>
        <button
          type="button"
          onClick={resetDemoData}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-[#AEB5BF] hover:text-white text-[11px] font-medium transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset Demo Data</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F5F6] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[252px] shrink-0 bg-[#17191D] sticky top-0 h-screen no-print">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-[264px] bg-[#17191D] h-full">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-[#E5E8EC] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#17191D] hover:bg-[#F4F5F6] cursor-pointer"
              aria-label="Open admin navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-medium text-[#616773] truncate">
              <span>Admin</span>
              <span className="mx-2 text-[#AEB5BF]">/</span>
              <span className="text-[#17191D] font-semibold">{activeNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <label htmlFor="active-role-select" className="hidden sm:inline text-xs text-[#616773] whitespace-nowrap">
              Demo Role:
            </label>
            <select
              id="active-role-select"
              value={activeRole.id}
              onChange={(e) => setActiveRoleId(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-[#D8DDE3] bg-[#F4F5F6] text-xs font-semibold text-[#17191D] focus:border-[#2864F0] focus:outline-none"
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {can(activeTab, 'view') ? (
            children
          ) : (
            <div className="bg-white rounded-xl border border-[#E5E8EC] p-12 text-center max-w-lg mx-auto mt-10 space-y-3">
              <Lock className="w-8 h-8 text-[#AEB5BF] mx-auto" />
              <h2 className="font-display font-bold text-xl text-[#17191D]">Access restricted by role</h2>
              <p className="text-sm text-[#616773]">
                Your active role ({activeRole.name}) does not have view permission for{' '}
                <span className="font-semibold text-[#17191D]">{activeNav.label}</span>. Switch roles in the header to test Super Administrator access.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
