import React, { useState } from 'react';
import { useAdmin } from '../AdminContext';
import { RevenueAnalyticsChart, SalesComparisonChart } from '../components/ChartArea';
import './ReportsAnalytics.css';

export const ReportsAnalytics = () => {
  const { analytics, orders, products, categories, customers } = useAdmin();

  const [activeReportTab, setActiveReportTab] = useState('revenue'); // revenue, products, categories, customer

  // Product sales ranking from real orders
  const productPerformance = products.slice(0, 10).map((p) => {
    let unitsSold = 0;
    let revenueGen = 0;
    orders.forEach((o) => {
      if (o.items && Array.isArray(o.items)) {
        o.items.forEach((item) => {
          if (item.id === p.id || item.name === p.name) {
            const qty = Number(item.quantity) || 1;
            unitsSold += qty;
            revenueGen += (Number(item.price) || Number(p.price) || 0) * qty;
          }
        });
      }
    });
    return {
      id: p.id,
      name: p.name,
      category: p.category,
      price: p.price,
      unitsSold,
      revenueGen,
    };
  });

  // Category sales breakdown from real orders
  const categoryPerformance = categories.map((c) => {
    let rev = 0;
    orders.forEach((o) => {
      if (o.items && Array.isArray(o.items)) {
        o.items.forEach((item) => {
          if (item.category === c.name || (item.name && item.name.toLowerCase().includes(c.name.toLowerCase()))) {
            const qty = Number(item.quantity) || 1;
            rev += (Number(item.price) || 0) * qty;
          }
        });
      }
    });
    const share = analytics.totalRevenue > 0 ? `${Math.round((rev / analytics.totalRevenue) * 100)}%` : '0%';
    return {
      name: c.name,
      share,
      estRevenue: rev,
    };
  });

  const handleDownloadCSV = () => {
    const headers = ['Product / Category / Metric', 'Units Sold / Volume', 'Price (INR)', 'Revenue Generated (INR)'];
    const rows = productPerformance.map((p) => [
      `"${p.name}"`,
      p.unitsSold,
      p.price,
      p.revenueGen,
    ]);

    const csv = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const uri = encodeURI(csv);
    const link = document.createElement('a');
    link.href = uri;
    link.download = `Voylla_Financial_Report_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="admin-page reports-analytics-page" id="printableReportSection">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Executive Financial & Sales Reports</h1>
          <p className="admin-page-subtitle">
            Comprehensive business analytics, inventory valuation, product profitability, and tax breakdown.
          </p>
        </div>
        <div className="admin-page-actions no-print">
          <button className="admin-btn admin-btn--secondary" onClick={handleDownloadCSV}>
            <span>📥 Export Excel (CSV)</span>
          </button>
          <button className="admin-btn admin-btn--primary" onClick={handlePrintReport}>
            <span>🖨️ Print / Save PDF</span>
          </button>
        </div>
      </div>

      {/* KPI Financial Strips */}
      <div className="reports-kpi-summary-strip">
        <div className="report-strip-col">
          <span className="strip-label">Gross Revenue (Lifetime)</span>
          <strong className="strip-val">₹{analytics.totalRevenue.toLocaleString('en-IN')}</strong>
          <span className="strip-sub">Total billed merchandise</span>
        </div>
        <div className="report-strip-col">
          <span className="strip-label">Net Sales (After Returns)</span>
          <strong className="strip-val" style={{ color: '#10b981' }}>
            ₹{Math.round(analytics.totalRevenue * 0.94).toLocaleString('en-IN')}
          </strong>
          <span className="strip-sub">Estimated 94% retention</span>
        </div>
        <div className="report-strip-col">
          <span className="strip-label">Average Order Value (AOV)</span>
          <strong className="strip-val" style={{ color: '#d4af37' }}>
            ₹{orders.length ? Math.round(analytics.totalRevenue / orders.length).toLocaleString('en-IN') : 0}
          </strong>
          <span className="strip-sub">Per transaction benchmark</span>
        </div>
        <div className="report-strip-col">
          <span className="strip-label">GST Tax Liability (3%)</span>
          <strong className="strip-val" style={{ color: '#38bdf8' }}>
            ₹{Math.round(analytics.totalRevenue * 0.03).toLocaleString('en-IN')}
          </strong>
          <span className="strip-sub">Calculated for GSTIN reporting</span>
        </div>
      </div>

      {/* Charts */}
      <div className="reports-charts-grid">
        <RevenueAnalyticsChart />
        <SalesComparisonChart />
      </div>

      {/* Report Selection Tabs */}
      <div className="admin-page-tabs-bar no-print">
        <button
          className={`tab-btn ${activeReportTab === 'revenue' ? 'active' : ''}`}
          onClick={() => setActiveReportTab('revenue')}
        >
          💎 Product Performance Matrix
        </button>
        <button
          className={`tab-btn ${activeReportTab === 'categories' ? 'active' : ''}`}
          onClick={() => setActiveReportTab('categories')}
        >
          🗂️ Category Revenue Distribution
        </button>
        <button
          className={`tab-btn ${activeReportTab === 'customer' ? 'active' : ''}`}
          onClick={() => setActiveReportTab('customer')}
        >
          👥 Customer Lifetime Value (LTV)
        </button>
      </div>

      {/* Tab 1: Product Performance */}
      {activeReportTab === 'revenue' && (
        <div className="admin-table-container">
          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Jewellery Piece</th>
                  <th>Category</th>
                  <th>Unit Price</th>
                  <th>Units Sold</th>
                  <th>Gross Revenue (INR)</th>
                  <th>Share of Sales</th>
                </tr>
              </thead>
              <tbody>
                {productPerformance.map((p, idx) => {
                  const share = ((p.revenueGen / (analytics.totalRevenue || 1)) * 100).toFixed(1);
                  return (
                    <tr key={p.id}>
                      <td>
                        <strong className="rank-num">#{idx + 1}</strong>
                      </td>
                      <td>
                        <strong>{p.name}</strong>
                      </td>
                      <td>
                        <span className="category-pill">{p.category}</span>
                      </td>
                      <td>₹{p.price.toLocaleString('en-IN')}</td>
                      <td>
                        <strong>{p.unitsSold} units</strong>
                      </td>
                      <td>
                        <strong className="revenue-bold">₹{p.revenueGen.toLocaleString('en-IN')}</strong>
                      </td>
                      <td>
                        <div className="share-cell">
                          <span>{share}%</span>
                          <div className="share-track">
                            <div className="share-bar" style={{ width: `${Math.min(100, Number(share) * 4)}%` }} />
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Category Distribution */}
      {activeReportTab === 'categories' && (
        <div className="admin-table-container">
          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Category Name</th>
                  <th>Revenue Contribution</th>
                  <th>Estimated Revenue (INR)</th>
                  <th>Strategic Action</th>
                </tr>
              </thead>
              <tbody>
                {categoryPerformance.map((c, idx) => (
                  <tr key={idx}>
                    <td>
                      <strong>{c.name}</strong>
                    </td>
                    <td>
                      <span className="share-tag">{c.share}</span>
                    </td>
                    <td>
                      <strong className="revenue-bold">₹{c.estRevenue.toLocaleString('en-IN')}</strong>
                    </td>
                    <td>
                      <span className="strategy-text">
                        {idx < 2 ? 'Top driver: Prioritize high-margin bridal inventory' : 'Stable everyday recurring volume'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Customer LTV */}
      {activeReportTab === 'customer' && (
        <div className="admin-table-container">
          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer Name</th>
                  <th>Email & Phone</th>
                  <th>Location</th>
                  <th>Orders Completed</th>
                  <th>Lifetime Spend (LTV)</th>
                  <th>Customer Tier</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => {
                  const isVIP = c.totalSpent > 8000;
                  return (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.name}</strong>
                      </td>
                      <td>{c.email}</td>
                      <td>{c.city}, {c.state}</td>
                      <td>{c.totalOrders} orders</td>
                      <td>
                        <strong className="revenue-bold">₹{c.totalSpent.toLocaleString('en-IN')}</strong>
                      </td>
                      <td>
                        <span className={`tier-badge ${isVIP ? 'tier-vip' : 'tier-regular'}`}>
                          {isVIP ? '👑 Royalty VIP' : '✦ Silver Patron'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsAnalytics;
