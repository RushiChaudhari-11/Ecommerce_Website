import React, { useState } from 'react';
import { useAdmin } from './AdminContext';
import DashboardOverview from './pages/DashboardOverview';
import ProductManagement from './pages/ProductManagement';
import CategoryManagement from './pages/CategoryManagement';
import OrderManagement from './pages/OrderManagement';
import CustomerManagement from './pages/CustomerManagement';
import InventoryManagement from './pages/InventoryManagement';
import CouponManagement from './pages/CouponManagement';
import BannerManagement from './pages/BannerManagement';
import ReviewManagement from './pages/ReviewManagement';
import ReportsAnalytics from './pages/ReportsAnalytics';
import WebsiteSettings from './pages/WebsiteSettings';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminProfilePage from './pages/AdminProfilePage';
import LiveWebsiteAnalytics from './pages/LiveWebsiteAnalytics';
import AdminLogin from './AdminLogin';
import InvoiceModal from './components/InvoiceModal';
import './AdminLayout.css';

export const AdminLayout = ({ onNavigateStore }) => {
  const { adminAuth, logoutAdmin, analytics, adminToast } = useAdmin();

  // Active navigation section
  const [activeSection, setActiveSection] = useState('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  // Quick modals across pages
  const [quickInvoiceOrder, setQuickInvoiceOrder] = useState(null);

  // If not authenticated, show Admin Login
  if (!adminAuth) {
    return <AdminLogin onNavigateHome={onNavigateStore} />;
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊', group: 'Overview' },
    { id: 'live-analytics', label: 'Live Website Analytics', icon: '⚡', group: 'Overview' },
    { id: 'products', label: 'Products', icon: '💎', group: 'Catalog & Merchandising' },
    { id: 'categories', label: 'Categories', icon: '🗂️', group: 'Catalog & Merchandising' },
    {
      id: 'orders',
      label: 'Orders',
      icon: '📦',
      badge: analytics.pendingOrders > 0 ? analytics.pendingOrders : null,
      badgeColor: '#fbbf24',
      group: 'Sales & Operations',
    },
    { id: 'customers', label: 'Customers', icon: '👥', group: 'Sales & Operations' },
    {
      id: 'inventory',
      label: 'Inventory',
      icon: '🏬',
      badge: analytics.lowStockProducts > 0 ? `${analytics.lowStockProducts}` : null,
      badgeColor: '#f43f5e',
      group: 'Sales & Operations',
    },
    { id: 'coupons', label: 'Coupons & Offers', icon: '🏷️', group: 'Marketing & Content' },
    { id: 'banners', label: 'Homepage Banners', icon: '🖼️', group: 'Marketing & Content' },
    { id: 'reviews', label: 'Customer Reviews', icon: '⭐', group: 'Marketing & Content' },
    { id: 'reports', label: 'Analytics & Reports', icon: '📈', group: 'Administration' },
    { id: 'settings', label: 'Website Settings', icon: '⚙️', group: 'Administration' },
    { id: 'users', label: 'Admin Users & Roles', icon: '🛡️', group: 'Administration' },
    { id: 'profile', label: 'My Profile', icon: '👤', group: 'Account' },
  ];

  const handleNavClick = (id) => {
    setActiveSection(id);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    logoutAdmin();
  };

  return (
    <div className={`admin-app-root ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Sidebar */}
      <aside className={`admin-sidebar ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
        {/* Brand Header */}
        <div className="admin-sidebar__brand">
          <div className="admin-sidebar__logo-wrap" onClick={() => handleNavClick('dashboard')}>
            <span className="brand-gem-sparkle">✦</span>
            {!isSidebarCollapsed && (
              <div className="brand-text-col">
                <span className="brand-title">VOYLLA</span>
                <span className="brand-tag">FINE JEWELLERY</span>
              </div>
            )}
          </div>
          <button
            className="sidebar-collapse-toggle desktop-only"
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            title={isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {isSidebarCollapsed ? '▶' : '◀'}
          </button>
        </div>

        {/* Sidebar Nav List */}
        <div className="admin-sidebar__nav-wrapper">
          <nav className="admin-sidebar__nav">
            {navItems.map((item, idx) => {
              const showGroupHeader =
                !isSidebarCollapsed &&
                (idx === 0 || navItems[idx - 1].group !== item.group);

              return (
                <React.Fragment key={item.id}>
                  {showGroupHeader && (
                    <div className="nav-group-header">{item.group}</div>
                  )}
                  <button
                    className={`nav-item-btn ${activeSection === item.id ? 'active' : ''}`}
                    onClick={() => handleNavClick(item.id)}
                    title={item.label}
                  >
                    <span className="nav-icon">{item.icon}</span>
                    {!isSidebarCollapsed && <span className="nav-label">{item.label}</span>}
                    {!isSidebarCollapsed && item.badge && (
                      <span
                        className="nav-badge"
                        style={{ backgroundColor: item.badgeColor || '#d4af37' }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                </React.Fragment>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Bottom Profile & Logout */}
        <div className="admin-sidebar__footer">
          <button
            className="nav-item-btn logout-nav-btn"
            onClick={handleLogout}
            title="Log out of Admin"
          >
            <span className="nav-icon">🚪</span>
            {!isSidebarCollapsed && <span className="nav-label">Logout</span>}
          </button>

          {!isSidebarCollapsed && (
            <div className="admin-user-mini-badge" onClick={() => handleNavClick('profile')}>
              <span className="admin-avatar-small">{adminAuth.avatar || '👑'}</span>
              <div className="admin-user-meta">
                <span className="admin-user-name">{adminAuth.name}</span>
                <span className="admin-user-role">{adminAuth.role}</span>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main App Container */}
      <div className="admin-main-container">
        {/* Top Navbar */}
        <header className="admin-topbar">
          <div className="admin-topbar__left">
            <button
              className="mobile-hamburger-btn mobile-only"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle Navigation Menu"
            >
              ☰
            </button>
            <div className="admin-breadcrumb">
              <span className="breadcrumb-root">Admin Portal</span>
              <span className="breadcrumb-sep">/</span>
              <strong className="breadcrumb-current">
                {navItems.find((n) => n.id === activeSection)?.label || 'Dashboard'}
              </strong>
            </div>
          </div>

          <div className="admin-topbar__right">
            {/* View Live Storefront Button */}
            <button
              className="admin-btn admin-btn--secondary admin-btn--sm store-preview-btn"
              onClick={() => {
                logoutAdmin();
                onNavigateStore();
              }}
              title="Switch to customer-facing jewellery store"
            >
              <span>👁️ View Customer Store</span>
            </button>

            {/* Notifications Bell */}
            <div className="topbar-dropdown-anchor">
              <button
                className="topbar-icon-btn"
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                title="Notifications & Alerts"
              >
                <span>🔔</span>
                {analytics.pendingOrders > 0 && <span className="notification-dot" />}
              </button>

              {isNotificationsOpen && (
                <div className="notifications-popover" onClick={(e) => e.stopPropagation()}>
                  <div className="notif-header">
                    <h4>Operational Notifications</h4>
                    <span className="notif-count">{analytics.pendingOrders + analytics.lowStockProducts} alerts</span>
                  </div>
                  <div className="notif-list">
                    {analytics.pendingOrders > 0 && (
                      <div
                        className="notif-item"
                        onClick={() => {
                          setIsNotificationsOpen(false);
                          setActiveSection('orders');
                        }}
                      >
                        <span className="notif-icon">📦</span>
                        <div>
                          <strong>{analytics.pendingOrders} Orders Pending Fulfillment</strong>
                          <p>Customer orders awaiting dispatch verification</p>
                        </div>
                      </div>
                    )}
                    {analytics.lowStockProducts > 0 && (
                      <div
                        className="notif-item"
                        onClick={() => {
                          setIsNotificationsOpen(false);
                          setActiveSection('inventory');
                        }}
                      >
                        <span className="notif-icon">⚠️</span>
                        <div>
                          <strong>{analytics.lowStockProducts} Products Low in Stock</strong>
                          <p>Stock ≤ 5 units, schedule Jaipur workshop restock</p>
                        </div>
                      </div>
                    )}
                    <div className="notif-item">
                      <span className="notif-icon">💎</span>
                      <div>
                        <strong>Jaipur Heritage Collection Active</strong>
                        <p>All 12 categories syncing to customer store</p>
                      </div>
                    </div>
                  </div>
                  <button
                    className="notif-close-btn"
                    onClick={() => setIsNotificationsOpen(false)}
                  >
                    Close
                  </button>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="topbar-dropdown-anchor">
              <button
                className="topbar-profile-btn"
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
              >
                <span className="profile-btn-avatar">{adminAuth.avatar || '👑'}</span>
                <span className="profile-btn-name">{adminAuth.name}</span>
                <span className="profile-btn-caret">▾</span>
              </button>

              {isProfileDropdownOpen && (
                <div className="profile-popover" onClick={() => setIsProfileDropdownOpen(false)}>
                  <div className="profile-popover-header">
                    <strong>{adminAuth.name}</strong>
                    <span>{adminAuth.email}</span>
                    <span className="role-pill-sm">{adminAuth.role}</span>
                  </div>
                  <button
                    className="profile-popover-item"
                    onClick={() => setActiveSection('profile')}
                  >
                    👤 My Profile
                  </button>
                  <button
                    className="profile-popover-item"
                    onClick={() => setActiveSection('settings')}
                  >
                    ⚙️ Website Settings
                  </button>
                  <button
                    className="profile-popover-item profile-logout-item"
                    onClick={handleLogout}
                  >
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="admin-main-content">
          {activeSection === 'dashboard' && (
            <DashboardOverview
              setActiveSection={setActiveSection}
              onSelectOrder={(ord) => setQuickInvoiceOrder(ord)}
              onOpenAddProduct={() => setActiveSection('products')}
            />
          )}

          {activeSection === 'live-analytics' && <LiveWebsiteAnalytics />}

          {activeSection === 'products' && <ProductManagement />}
          {activeSection === 'categories' && <CategoryManagement />}
          {activeSection === 'orders' && <OrderManagement />}
          {activeSection === 'customers' && <CustomerManagement />}
          {activeSection === 'inventory' && <InventoryManagement />}
          {activeSection === 'coupons' && <CouponManagement />}
          {activeSection === 'banners' && <BannerManagement />}
          {activeSection === 'reviews' && <ReviewManagement />}
          {activeSection === 'reports' && <ReportsAnalytics />}
          {activeSection === 'settings' && <WebsiteSettings />}
          {activeSection === 'users' && <AdminUsersPage />}
          {activeSection === 'profile' && <AdminProfilePage />}
        </main>
      </div>

      {/* Quick Printable Invoice Modal if invoked from dashboard */}
      <InvoiceModal
        isOpen={!!quickInvoiceOrder}
        onClose={() => setQuickInvoiceOrder(null)}
        order={quickInvoiceOrder}
      />

      {/* Floating Admin Toast */}
      {adminToast && (
        <div className={`admin-floating-toast toast--${adminToast.type || 'success'}`}>
          <span className="toast-icon">
            {adminToast.type === 'error' ? '✕' : adminToast.type === 'info' ? 'ℹ' : '✓'}
          </span>
          <span className="toast-msg">{adminToast.message}</span>
        </div>
      )}

      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="admin-mobile-backdrop"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};

export default AdminLayout;
