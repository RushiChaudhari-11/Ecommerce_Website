import React from 'react';
import { useAdmin } from '../AdminContext';
import StatCard from '../components/StatCard';
import { RevenueAnalyticsChart, SalesComparisonChart } from '../components/ChartArea';
import OrderStatusBadge from '../components/OrderStatusBadge';
import './DashboardOverview.css';

export const DashboardOverview = ({ setActiveSection, onSelectOrder, onOpenAddProduct }) => {
  const { analytics, orders, products, customers, categories } = useAdmin();

  // Top bestsellers
  const bestSellersList = products
    .filter((p) => p.isBestSeller || p.badge === 'BESTSELLER')
    .slice(0, 5);

  // Category breakdown
  const categoryStats = categories.slice(0, 5).map((cat) => {
    const count = products.filter(
      (p) => p.category && p.category.toLowerCase().includes(cat.name.toLowerCase().substring(0, 5))
    ).length;
    return {
      name: cat.name,
      count: count,
    };
  });

  // Recent 5 orders
  const recentOrders = orders.slice(0, 5);

  return (
    <div className="admin-page dashboard-overview-page">
      {/* Top Welcome Banner */}
      <div className="dashboard-hero-banner">
        <div className="dashboard-hero-content">
          <span className="dashboard-hero-pill">VOYLLA EXECUTIVE SUITE</span>
          <h1 className="dashboard-hero-title">Jewellery Enterprise Cockpit</h1>
          <p className="dashboard-hero-desc">
            Real-time live monitoring of royal collections, sales volumes, customer orders, and Jaipur workshop inventory.
          </p>
        </div>
        <div className="dashboard-hero-actions">
          <button
            className="admin-btn admin-btn--primary"
            onClick={onOpenAddProduct}
          >
            <span>+ Add New Product</span>
          </button>
          <button
            className="admin-btn admin-btn--secondary"
            onClick={() => setActiveSection('live-analytics')}
          >
            <span>⚡ Live Website Analytics</span>
          </button>
          <button
            className="admin-btn admin-btn--secondary"
            onClick={() => setActiveSection('orders')}
          >
            <span>📦 View Orders ({analytics.pendingOrders} Pending)</span>
          </button>
        </div>
      </div>

      {/* 12 Core KPI Metric Cards */}
      <div className="dashboard-kpi-grid">
        <StatCard
          title="Total Revenue"
          value={`₹${analytics.totalRevenue.toLocaleString('en-IN')}`}
          subValue="Gross lifetime sales"
          change={analytics.totalRevenue > 0 ? "Live" : "₹0 sales"}
          isPositive={analytics.totalRevenue > 0}
          icon="₹"
          accentColor="#d4af37"
          onClick={() => setActiveSection('reports')}
        />
        <StatCard
          title="Today's Sales"
          value={`₹${analytics.todaySales.toLocaleString('en-IN')}`}
          subValue="Current business day"
          change={analytics.todaySales > 0 ? "Live" : "₹0 today"}
          isPositive={analytics.todaySales > 0}
          icon="⚡"
          accentColor="#10b981"
          onClick={() => setActiveSection('orders')}
        />
        <StatCard
          title="Monthly Revenue"
          value={`₹${analytics.monthlyRevenue.toLocaleString('en-IN')}`}
          subValue="Current month run-rate"
          change={analytics.monthlyRevenue > 0 ? "Live" : "₹0 this month"}
          isPositive={analytics.monthlyRevenue > 0}
          icon="📈"
          accentColor="#38bdf8"
          onClick={() => setActiveSection('reports')}
        />
        <StatCard
          title="Total Orders"
          value={analytics.totalOrders}
          subValue={`${analytics.completedOrders} delivered`}
          change={analytics.totalOrders > 0 ? `${analytics.totalOrders} total` : "0 orders"}
          isPositive={analytics.totalOrders > 0}
          icon="📦"
          accentColor="#a78bfa"
          onClick={() => setActiveSection('orders')}
        />
        <StatCard
          title="Pending Orders"
          value={analytics.pendingOrders}
          subValue="Needs dispatch verification"
          change={analytics.pendingOrders > 0 ? "Action required" : "All cleared"}
          isPositive={analytics.pendingOrders === 0}
          icon="⏳"
          accentColor="#fbbf24"
          onClick={() => setActiveSection('orders')}
        />
        <StatCard
          title="Completed Orders"
          value={analytics.completedOrders}
          subValue="Successfully delivered"
          change={analytics.completedOrders > 0 ? `${analytics.completedOrders} delivered` : "0 delivered"}
          isPositive={true}
          icon="✓"
          accentColor="#34d399"
          onClick={() => setActiveSection('orders')}
        />
        <StatCard
          title="Cancelled Orders"
          value={analytics.cancelledOrders}
          subValue="Refunds processed"
          change={analytics.cancelledOrders > 0 ? `${analytics.cancelledOrders} cancelled` : "0 cancelled"}
          isPositive={analytics.cancelledOrders === 0}
          icon="✕"
          accentColor="#f43f5e"
          onClick={() => setActiveSection('orders')}
        />
        <StatCard
          title="Total Products"
          value={analytics.totalProducts}
          subValue="Across all collections"
          change={analytics.totalProducts > 0 ? `${analytics.totalProducts} live` : "0 products"}
          isPositive={analytics.totalProducts > 0}
          icon="💎"
          accentColor="#e879f9"
          onClick={() => setActiveSection('products')}
        />
        <StatCard
          title="Total Customers"
          value={analytics.totalCustomers}
          subValue="Registered buyers"
          change={analytics.totalCustomers > 0 ? `${analytics.totalCustomers} registered` : "0 registered"}
          isPositive={analytics.totalCustomers > 0}
          icon="👥"
          accentColor="#60a5fa"
          onClick={() => setActiveSection('customers')}
        />
        <StatCard
          title="Total Categories"
          value={analytics.totalCategories}
          subValue="Active design departments"
          change={`${analytics.totalCategories} active`}
          isPositive={true}
          icon="🗂️"
          accentColor="#fb923c"
          onClick={() => setActiveSection('categories')}
        />
        <StatCard
          title="Low Stock Alert"
          value={analytics.lowStockProducts}
          subValue="Items with ≤ 5 units"
          change={analytics.lowStockProducts > 0 ? "Restock alert" : "Sufficient"}
          isPositive={analytics.lowStockProducts === 0}
          icon="⚠️"
          accentColor="#f59e0b"
          onClick={() => setActiveSection('inventory')}
        />
        <StatCard
          title="Out of Stock"
          value={analytics.outOfStockProducts}
          subValue="Unavailable for purchase"
          change={analytics.outOfStockProducts > 0 ? "Action needed" : "All in stock"}
          isPositive={analytics.outOfStockProducts === 0}
          icon="🚫"
          accentColor="#f43f5e"
          onClick={() => setActiveSection('inventory')}
        />
      </div>

      {/* Analytics Charts Section */}
      <div className="dashboard-charts-grid">
        <RevenueAnalyticsChart orders={orders} />
        <SalesComparisonChart orders={orders} />
      </div>

      {/* Recent Customer Orders Table (Full Width) */}
      <div className="dashboard-panel dashboard-panel--orders">
        <div className="dashboard-panel__header">
          <div>
            <h3 className="dashboard-panel__title">Recent Customer Orders</h3>
            <p className="dashboard-panel__subtitle">Latest transactions received on store</p>
          </div>
          <button
            className="admin-btn admin-btn--ghost admin-btn--sm"
            onClick={() => setActiveSection('orders')}
          >
            View All Orders →
          </button>
        </div>

        <div className="admin-table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '36px 20px', color: '#64748b' }}>
                    <div style={{ fontSize: '28px', marginBottom: '8px' }}>📦</div>
                    <div style={{ fontWeight: '600', color: '#334155', fontSize: '15px' }}>No Customer Orders Yet</div>
                    <div style={{ fontSize: '13px', marginTop: '4px' }}>Live purchases made on the website will instantly appear here in real-time.</div>
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order.orderId}>
                    <td>
                      <span className="order-id-code">#{order.orderId}</span>
                    </td>
                    <td>
                      <div className="order-customer-info">
                        <strong>{order.customerName}</strong>
                        <span className="text-muted">{order.shippingAddress ? order.shippingAddress.split(',').slice(-2)[0] : ''}</span>
                      </div>
                    </td>
                    <td className="text-muted">{order.date ? order.date.split(',')[0] : ''}</td>
                    <td>
                      <strong className="order-total-price">₹ {order.total ? order.total.toLocaleString('en-IN') : 0}</strong>
                    </td>
                    <td>
                      <span className="payment-method-pill">{order.paymentMethod}</span>
                    </td>
                    <td>
                      <OrderStatusBadge status={order.orderStatus} />
                    </td>
                    <td>
                      <button
                        className="admin-btn admin-btn--secondary admin-btn--sm"
                        onClick={() => onSelectOrder && onSelectOrder(order)}
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Insights Grid: Best Sellers, Category Mix, and Recent Customers arranged cleanly below */}
      <div className="dashboard-bottom-grid">
        {/* Best-Selling Products */}
        <div className="dashboard-panel">
          <div className="dashboard-panel__header">
            <div>
              <h3 className="dashboard-panel__title">Top Best Sellers</h3>
              <p className="dashboard-panel__subtitle">Highest demand handcrafted pieces</p>
            </div>
            <button
              className="admin-btn admin-btn--ghost admin-btn--sm"
              onClick={() => setActiveSection('products')}
            >
              All Products →
            </button>
          </div>
          <div className="bestsellers-list">
            {bestSellersList.map((product) => (
              <div key={product.id} className="bestseller-item">
                <img
                  src={product.image}
                  alt={product.name}
                  className="bestseller-img"
                  onError={(e) => {
                    e.target.src = '/images/products/phulwari-choker-set.jpg';
                  }}
                />
                <div className="bestseller-details">
                  <h5 className="bestseller-name">{product.name}</h5>
                  <div className="bestseller-meta">
                    <span className="bestseller-price">₹ {product.price.toLocaleString('en-IN')}</span>
                    <span className="bestseller-stock">Stock: {product.stock} units</span>
                  </div>
                </div>
                <span className="bestseller-tag">★ {product.rating || '5.0'}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Categories */}
        <div className="dashboard-panel">
          <div className="dashboard-panel__header">
            <div>
              <h3 className="dashboard-panel__title">Top Category Mix</h3>
              <p className="dashboard-panel__subtitle">Active inventory distribution</p>
            </div>
            <button
              className="admin-btn admin-btn--ghost admin-btn--sm"
              onClick={() => setActiveSection('categories')}
            >
              Manage →
            </button>
          </div>
          <div className="category-performance-list">
            {categoryStats.map((cat, idx) => (
              <div key={idx} className="category-bar-item">
                <div className="category-bar-header">
                  <span className="cat-name">{cat.name}</span>
                  <span className="cat-count">{cat.count} designs</span>
                </div>
                <div className="cat-progress-track">
                  <div
                    className="cat-progress-fill"
                    style={{
                      width: `${Math.min(100, cat.count * 12)}%`,
                      background:
                        idx === 0 ? '#c87b62' : idx === 1 ? '#d97706' : idx === 2 ? '#0284c7' : '#7c3aed',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Customer Registrations */}
        <div className="dashboard-panel">
          <div className="dashboard-panel__header">
            <div>
              <h3 className="dashboard-panel__title">Recent Customers</h3>
              <p className="dashboard-panel__subtitle">Newest buyers across India</p>
            </div>
            <button
              className="admin-btn admin-btn--ghost admin-btn--sm"
              onClick={() => setActiveSection('customers')}
            >
              View All ({customers.length}) →
            </button>
          </div>
          <div className="recent-customers-mini-list">
            {customers.slice(0, 5).map((c) => (
              <div key={c.id} className="customer-mini-card">
                <div className="customer-avatar-badge">{c.avatar}</div>
                <div className="customer-mini-info">
                  <strong>{c.name}</strong>
                  <span>{c.city}, {c.state}</span>
                </div>
                <div className="customer-mini-spend">
                  <span>{c.totalOrders} {c.totalOrders === 1 ? 'order' : 'orders'}</span>
                  <strong>₹ {c.totalSpent.toLocaleString('en-IN')}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
