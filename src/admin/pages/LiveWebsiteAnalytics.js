import React, { useState, useMemo } from 'react';
import { useAdmin } from '../AdminContext';
import './LiveWebsiteAnalytics.css';

export const LiveWebsiteAnalytics = () => {
  const { analyticsEvents = [], customers = [] } = useAdmin();

  // Active Tab
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'accounts' | 'cart' | 'categories' | 'stream'

  // Date Range Filtering
  const [datePreset, setDatePreset] = useState('all'); // 'today' | '7days' | '15days' | '1month' | 'all' | 'custom'
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Search queries per tab
  const [searchAccountQuery, setSearchAccountQuery] = useState('');
  const [searchCartQuery, setSearchCartQuery] = useState('');
  const [searchCategoryQuery, setSearchCategoryQuery] = useState('');

  // Preset Handlers
  const handleSelectPreset = (preset) => {
    setDatePreset(preset);
    const today = new Date();
    const formatDate = (d) => d.toISOString().split('T')[0];

    if (preset === 'today') {
      const todayStr = formatDate(today);
      setStartDate(todayStr);
      setEndDate(todayStr);
    } else if (preset === '7days') {
      const past = new Date();
      past.setDate(today.getDate() - 7);
      setStartDate(formatDate(past));
      setEndDate(formatDate(today));
    } else if (preset === '15days') {
      const past = new Date();
      past.setDate(today.getDate() - 15);
      setStartDate(formatDate(past));
      setEndDate(formatDate(today));
    } else if (preset === '1month') {
      const past = new Date();
      past.setDate(today.getDate() - 30);
      setStartDate(formatDate(past));
      setEndDate(formatDate(today));
    } else if (preset === 'all') {
      setStartDate('');
      setEndDate('');
    }
  };

  // Custom Date Change Handler
  const handleCustomDateChange = (startVal, endVal) => {
    setDatePreset('custom');
    if (startVal !== undefined) setStartDate(startVal);
    if (endVal !== undefined) setEndDate(endVal);
  };

  // Filter events by selected date range
  const filteredEvents = useMemo(() => {
    return analyticsEvents.filter((evt) => {
      if (!startDate && !endDate) return true;

      let eventDate = evt.date;
      if (!eventDate && evt.timestamp) {
        try {
          eventDate = new Date(evt.timestamp).toISOString().split('T')[0];
        } catch (e) {}
      }
      if (!eventDate) return true;

      if (startDate && eventDate < startDate) return false;
      if (endDate && eventDate > endDate) return false;
      return true;
    });
  }, [analyticsEvents, startDate, endDate]);

  // Specific event slices
  const cartEvents = useMemo(() => {
    return filteredEvents.filter((e) => e.type === 'add_to_cart');
  }, [filteredEvents]);

  const categoryEvents = useMemo(() => {
    return filteredEvents.filter((e) => e.type === 'view_category');
  }, [filteredEvents]);

  const authEvents = useMemo(() => {
    return filteredEvents.filter((e) => e.type === 'sign_up' || e.type === 'sign_in');
  }, [filteredEvents]);

  // Filtered Customers based on date range & search
  const filteredCustomers = useMemo(() => {
    return customers.filter((cust) => {
      if (startDate || endDate) {
        let custDate = '';
        if (cust.createdAt) {
          try {
            if (typeof cust.createdAt === 'string') {
              custDate = cust.createdAt.split('T')[0];
            } else if (cust.createdAt.toDate) {
              custDate = cust.createdAt.toDate().toISOString().split('T')[0];
            } else if (cust.createdAt.seconds) {
              custDate = new Date(cust.createdAt.seconds * 1000).toISOString().split('T')[0];
            }
          } catch (e) {}
        }
        if (custDate) {
          if (startDate && custDate < startDate) return false;
          if (endDate && custDate > endDate) return false;
        }
      }

      if (searchAccountQuery) {
        const q = searchAccountQuery.toLowerCase();
        const name = (cust.name || cust.fullName || '').toLowerCase();
        const email = (cust.email || '').toLowerCase();
        const phone = (cust.phone || '').toLowerCase();
        return name.includes(q) || email.includes(q) || phone.includes(q);
      }
      return true;
    });
  }, [customers, startDate, endDate, searchAccountQuery]);

  // Aggregate metrics
  const totalCartValue = useMemo(() => {
    return cartEvents.reduce((acc, evt) => {
      const val = Number(evt.details?.total) || (Number(evt.details?.price) * Number(evt.details?.quantity)) || 0;
      return acc + val;
    }, 0);
  }, [cartEvents]);

  // Category Popularity ranking
  const categoryStats = useMemo(() => {
    const counts = {};
    categoryEvents.forEach((evt) => {
      const cat = evt.details?.categoryName || 'General Storefront';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    const total = categoryEvents.length || 1;
    return Object.entries(counts)
      .map(([name, count]) => ({
        name,
        count,
        percentage: Math.round((count / total) * 100),
      }))
      .sort((a, b) => b.count - a.count);
  }, [categoryEvents]);

  // Format Helper
  const formatDateTime = (timestamp, fallbackDate) => {
    if (timestamp) {
      try {
        const d = new Date(timestamp);
        return d.toLocaleString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        });
      } catch (e) {}
    }
    return fallbackDate || 'Just now';
  };

  return (
    <div className="live-analytics-container premium-suite">
      {/* Top Luxury Header */}
      <div className="analytics-header premium-header-card">
        <div className="analytics-header__info">
          <div className="analytics-title-row">
            <h2>Live Website Intelligence</h2>
            <div className="live-badge-indicator pulse-glow">
              <span className="live-dot" />
              <span>REAL-TIME LIVE STREAM</span>
            </div>
          </div>
          <p className="analytics-subtitle">
            Executive monitoring of live shoppers, account registrations, bag additions, and category traffic.
          </p>
        </div>

        {/* Global Date Range Controls */}
        <div className="analytics-header__controls">
          <div className="date-preset-pills">
            <button
              className={`preset-pill ${datePreset === 'today' ? 'preset-pill--active' : ''}`}
              onClick={() => handleSelectPreset('today')}
            >
              Today
            </button>
            <button
              className={`preset-pill ${datePreset === '7days' ? 'preset-pill--active' : ''}`}
              onClick={() => handleSelectPreset('7days')}
            >
              Last 7 Days
            </button>
            <button
              className={`preset-pill ${datePreset === '15days' ? 'preset-pill--active' : ''}`}
              onClick={() => handleSelectPreset('15days')}
            >
              15 Days
            </button>
            <button
              className={`preset-pill ${datePreset === '1month' ? 'preset-pill--active' : ''}`}
              onClick={() => handleSelectPreset('1month')}
            >
              1 Month
            </button>
            <button
              className={`preset-pill ${datePreset === 'all' ? 'preset-pill--active' : ''}`}
              onClick={() => handleSelectPreset('all')}
            >
              All Time
            </button>
          </div>

          <div className="date-inputs-row">
            <div className="date-field">
              <label>From:</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => handleCustomDateChange(e.target.value, endDate)}
                className="date-input"
              />
            </div>
            <div className="date-field">
              <label>To:</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => handleCustomDateChange(startDate, e.target.value)}
                className="date-input"
              />
            </div>
            {(startDate || endDate) && (
              <button
                className="clear-date-btn"
                onClick={() => handleSelectPreset('all')}
                title="Clear date filter"
              >
                ✕ Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4 Premium Metric Highlight Cards */}
      <div className="analytics-kpi-grid">
        <div
          className={`kpi-card ${activeTab === 'accounts' ? 'kpi-card--active' : ''}`}
          onClick={() => setActiveTab('accounts')}
        >
          <div className="kpi-icon kpi-icon--users">👥</div>
          <div className="kpi-body">
            <span className="kpi-label">Customer Accounts</span>
            <div className="kpi-number">
              {filteredCustomers.length}{' '}
              <span className="kpi-subtext">registered</span>
            </div>
            <span className="kpi-hint">{authEvents.length} login/sign-up actions</span>
          </div>
        </div>

        <div
          className={`kpi-card ${activeTab === 'cart' ? 'kpi-card--active' : ''}`}
          onClick={() => setActiveTab('cart')}
        >
          <div className="kpi-icon kpi-icon--cart">🛒</div>
          <div className="kpi-body">
            <span className="kpi-label">Added To Bag</span>
            <div className="kpi-number">
              {cartEvents.length}{' '}
              <span className="kpi-subtext">items</span>
            </div>
            <span className="kpi-hint">₹{totalCartValue.toLocaleString('en-IN')} potential bag value</span>
          </div>
        </div>

        <div
          className={`kpi-card ${activeTab === 'categories' ? 'kpi-card--active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          <div className="kpi-icon kpi-icon--category">🗂️</div>
          <div className="kpi-body">
            <span className="kpi-label">Category Visits</span>
            <div className="kpi-number">
              {categoryEvents.length}{' '}
              <span className="kpi-subtext">views</span>
            </div>
            <span className="kpi-hint">
              Top: {categoryStats[0]?.name || 'Store'} ({categoryStats[0]?.count || 0})
            </span>
          </div>
        </div>

        <div
          className={`kpi-card ${activeTab === 'stream' ? 'kpi-card--active' : ''}`}
          onClick={() => setActiveTab('stream')}
        >
          <div className="kpi-icon kpi-icon--pulse">⚡</div>
          <div className="kpi-body">
            <span className="kpi-label">Live Activity Feed</span>
            <div className="kpi-number">
              {filteredEvents.length}{' '}
              <span className="kpi-subtext">events</span>
            </div>
            <span className="kpi-hint">Continuous Cloud Firestore stream</span>
          </div>
        </div>
      </div>

      {/* Floating Segmented Capsule Navigation Tabs */}
      <div className="premium-tabs-capsule-bar">
        <button
          className={`capsule-tab-btn ${activeTab === 'overview' ? 'capsule-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <span className="tab-icon">📊</span>
          <span>Comprehensive Overview</span>
        </button>
        <button
          className={`capsule-tab-btn ${activeTab === 'accounts' ? 'capsule-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('accounts')}
        >
          <span className="tab-icon">👥</span>
          <span>Accounts & Sign-Ins</span>
          <span className="tab-badge-pill">{filteredCustomers.length}</span>
        </button>
        <button
          className={`capsule-tab-btn ${activeTab === 'cart' ? 'capsule-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('cart')}
        >
          <span className="tab-icon">🛒</span>
          <span>Add To Cart Tracker</span>
          <span className="tab-badge-pill">{cartEvents.length}</span>
        </button>
        <button
          className={`capsule-tab-btn ${activeTab === 'categories' ? 'capsule-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          <span className="tab-icon">🗂️</span>
          <span>Category Traffic</span>
          <span className="tab-badge-pill">{categoryEvents.length}</span>
        </button>
        <button
          className={`capsule-tab-btn ${activeTab === 'stream' ? 'capsule-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('stream')}
        >
          <span className="tab-icon">⚡</span>
          <span>Live Stream</span>
          <span className="tab-badge-pill tab-badge-pill--live">{filteredEvents.length}</span>
        </button>
      </div>

      {/* TAB CONTENT 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="analytics-section-vertical-stack">
          {/* 1. Full Horizontal: Recent Products Added to Cart Card */}
          <div className="analytics-card premium-card full-width-card">
            <div className="analytics-card__header">
              <div className="card-header-title-box">
                <span className="card-header-icon">🛒</span>
                <div>
                  <h3>Recent Products Added to Bag</h3>
                  <p className="card-desc">Live real-time feed of products added to shopper bags</p>
                </div>
              </div>
              <button className="link-action-pill" onClick={() => setActiveTab('cart')}>
                View All ({cartEvents.length}) →
              </button>
            </div>

            <div className="table-responsive">
              <table className="analytics-table premium-table">
                <thead>
                  <tr>
                    <th>Customer Info</th>
                    <th>Product</th>
                    <th>Variant</th>
                    <th>Unit Price</th>
                    <th>Quantity</th>
                    <th>Total Amount</th>
                    <th>Date & Time</th>
                  </tr>
                </thead>
                <tbody>
                  {cartEvents.slice(0, 8).map((evt) => (
                    <tr key={evt.id}>
                      <td>
                        <div className="user-profile-cell">
                          <span className="user-avatar-circle">
                            {(evt.userName || 'G')[0].toUpperCase()}
                          </span>
                          <div>
                            <strong className="user-name-bold">{evt.userName || 'Guest Visitor'}</strong>
                            <span className="user-email-text">{evt.userEmail || 'guest@store.visitor'}</span>
                            {evt.isRegistered ? (
                              <span className="registered-pill">Verified Account</span>
                            ) : (
                              <span className="guest-pill">Guest Visitor</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="prod-thumb-cell">
                          {evt.details?.image ? (
                            <img src={evt.details.image} alt="" className="prod-thumb-img" />
                          ) : (
                            <div className="prod-thumb-placeholder">💎</div>
                          )}
                          <div className="prod-name-box">
                            <span className="prod-name-text">{evt.details?.productName || 'Jewellery Piece'}</span>
                            <span className="prod-category-tag">{evt.details?.category || 'Fine Jewellery'}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="variant-tag-luxury">✨ {evt.details?.variant || 'Standard'}</span>
                      </td>
                      <td>
                        <strong className="price-plain">₹{Number(evt.details?.price || 0).toLocaleString('en-IN')}</strong>
                      </td>
                      <td>
                        <span className="qty-badge-round">{evt.details?.quantity || 1} units</span>
                      </td>
                      <td className="total-cell-green">
                        ₹{(Number(evt.details?.total) || (Number(evt.details?.price || 0) * Number(evt.details?.quantity || 1))).toLocaleString('en-IN')}
                      </td>
                      <td className="time-cell">
                        <span className="time-badge">{formatDateTime(evt.timestamp, evt.date)}</span>
                      </td>
                    </tr>
                  ))}
                  {cartEvents.length === 0 && (
                    <tr>
                      <td colSpan="7" className="empty-table-state">
                        🛒 No cart addition events recorded in this date range.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* 2. Full Horizontal Below: Category Traffic Ranking Card */}
          <div className="analytics-card premium-card full-width-card">
            <div className="analytics-card__header">
              <div className="card-header-title-box">
                <span className="card-header-icon">🗂️</span>
                <div>
                  <h3>Category Traffic Ranking</h3>
                  <p className="card-desc">Most visited jewellery collections by live store visitors</p>
                </div>
              </div>
              <button className="link-action-pill" onClick={() => setActiveTab('categories')}>
                Full Log ({categoryEvents.length}) →
              </button>
            </div>

            {/* Category Traffic Quick KPI Chips */}
            <div className="category-kpi-summary-row">
              <div className="cat-kpi-pill">
                <span className="cat-kpi-lbl">Total Category Visits:</span>
                <strong className="cat-kpi-val">{categoryEvents.length} views</strong>
              </div>
              <div className="cat-kpi-pill">
                <span className="cat-kpi-lbl">Top Collection:</span>
                <strong className="cat-kpi-val" style={{ color: '#b45309' }}>
                  {categoryStats.length > 0 ? categoryStats[0].name : '—'}
                </strong>
              </div>
              <div className="cat-kpi-pill">
                <span className="cat-kpi-lbl">Active Collections Browsed:</span>
                <strong className="cat-kpi-val" style={{ color: '#047857' }}>
                  {categoryStats.length} collections
                </strong>
              </div>
            </div>

            {/* Multi-Column Modern Grid for Category Ranks */}
            <div className="category-rank-grid-modern">
              {categoryStats.map((item, idx) => (
                <div key={item.name} className="category-rank-card-modern">
                  <div className="rank-card-top">
                    <div className={`rank-medal-badge rank-medal--${idx === 0 ? 'gold' : idx === 1 ? 'silver' : idx === 2 ? 'bronze' : 'default'}`}>
                      {idx === 0 ? '🥇 #1' : idx === 1 ? '🥈 #2' : idx === 2 ? '🥉 #3' : `#${idx + 1}`}
                    </div>
                    <span className="rank-badge-percent">{item.percentage}% traffic</span>
                  </div>

                  <div className="rank-card-body">
                    <h4 className="rank-category-name">{item.name}</h4>
                    <span className="rank-visits-count">{item.count} visitor visits</span>
                  </div>

                  <div className="rank-progress-track">
                    <div
                      className="rank-progress-fill"
                      style={{ width: `${Math.max(8, Math.min(100, item.percentage))}%` }}
                    />
                  </div>
                </div>
              ))}
              {categoryStats.length === 0 && (
                <div className="empty-table-state" style={{ gridColumn: '1 / -1' }}>
                  🗂️ No category visits recorded yet in this date range.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: ACCOUNTS & SIGN-IN ACTIVITY */}
      {activeTab === 'accounts' && (
        <div className="analytics-card premium-card">
          <div className="analytics-card__header">
            <div>
              <h3>👥 Registered Customer Accounts & Sign-In Activity</h3>
              <p className="card-desc">All user accounts with profile details, contact info, total orders, and lifetime value.</p>
            </div>
            <div className="search-bar-inline">
              <input
                type="text"
                placeholder="Search by customer name, email, or phone..."
                value={searchAccountQuery}
                onChange={(e) => setSearchAccountQuery(e.target.value)}
                className="table-search-input"
              />
            </div>
          </div>

          <div className="table-responsive">
            <table className="analytics-table premium-table">
              <thead>
                <tr>
                  <th>Customer Profile</th>
                  <th>Email Address</th>
                  <th>Phone Number</th>
                  <th>Account Created</th>
                  <th>Total Orders</th>
                  <th>Total Spent</th>
                  <th>Privilege Tier</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((cust) => {
                  let createdDisplay = 'Registered';
                  if (cust.createdAt) {
                    try {
                      if (cust.createdAt.toDate) {
                        createdDisplay = cust.createdAt.toDate().toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        });
                      } else if (cust.createdAt.seconds) {
                        createdDisplay = new Date(cust.createdAt.seconds * 1000).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        });
                      } else {
                        createdDisplay = String(cust.createdAt).split('T')[0];
                      }
                    } catch (e) {}
                  }

                  return (
                    <tr key={cust.uid || cust.id || cust.email}>
                      <td>
                        <div className="user-profile-cell">
                          <span className="user-avatar-circle">
                            {(cust.name || cust.fullName || cust.email || 'U')[0].toUpperCase()}
                          </span>
                          <div>
                            <strong className="user-name-bold">{cust.name || cust.fullName || 'Valued Customer'}</strong>
                            <span className="user-id-text">UID: {String(cust.uid || cust.id).substring(0, 8)}...</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <a href={`mailto:${cust.email}`} className="email-link">
                          {cust.email || '—'}
                        </a>
                      </td>
                      <td>
                        <span className="phone-text">{cust.phone || '—'}</span>
                      </td>
                      <td>{createdDisplay}</td>
                      <td>
                        <strong>{cust.totalOrders || 0} orders</strong>
                      </td>
                      <td className="total-cell-green">
                        ₹{(Number(cust.totalSpent) || 0).toLocaleString('en-IN')}
                      </td>
                      <td>
                        <span className="tier-tag">{cust.tier || 'Privilege Member'}</span>
                      </td>
                      <td>
                        <span className={`status-badge status--${(cust.status || 'Active').toLowerCase()}`}>
                          ● {cust.status || 'Active'}
                        </span>
                      </td>
                    </tr>
                  );
                })}

                {filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan="8" className="empty-table-state">
                      👥 No customer accounts match the filter criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT 3: ADD TO CART TRACKER */}
      {activeTab === 'cart' && (
        <div className="analytics-card premium-card">
          <div className="analytics-card__header">
            <div>
              <h3>🛒 Real-Time Add To Cart Activity Log</h3>
              <p className="card-desc">Tracks which user added which product to their bag, with variant, price, and timestamp.</p>
            </div>
            <div className="search-bar-inline">
              <input
                type="text"
                placeholder="Search by product, customer, or email..."
                value={searchCartQuery}
                onChange={(e) => setSearchCartQuery(e.target.value)}
                className="table-search-input"
              />
            </div>
          </div>

          <div className="table-responsive">
            <table className="analytics-table premium-table">
              <thead>
                <tr>
                  <th>Customer / Visitor</th>
                  <th>Product Details</th>
                  <th>Selected Variant</th>
                  <th>Unit Price</th>
                  <th>Quantity</th>
                  <th>Total Amount</th>
                  <th>Exact Date & Time</th>
                </tr>
              </thead>
              <tbody>
                {cartEvents
                  .filter((evt) => {
                    if (!searchCartQuery) return true;
                    const q = searchCartQuery.toLowerCase();
                    const uName = (evt.userName || '').toLowerCase();
                    const uEmail = (evt.userEmail || '').toLowerCase();
                    const pName = (evt.details?.productName || '').toLowerCase();
                    return uName.includes(q) || uEmail.includes(q) || pName.includes(q);
                  })
                  .map((evt) => {
                    const price = Number(evt.details?.price) || 0;
                    const qty = Number(evt.details?.quantity) || 1;
                    const total = Number(evt.details?.total) || price * qty;

                    return (
                      <tr key={evt.id}>
                        <td>
                          <div className="user-profile-cell">
                            <span className="user-avatar-circle">
                              {(evt.userName || 'G')[0].toUpperCase()}
                            </span>
                            <div>
                              <strong className="user-name-bold">{evt.userName || 'Guest Visitor'}</strong>
                              <span className="user-email-text">{evt.userEmail || 'guest@store.visitor'}</span>
                              {evt.userPhone && <span className="user-phone-text">📞 {evt.userPhone}</span>}
                              {evt.isRegistered ? (
                                <span className="registered-pill">Verified Account</span>
                              ) : (
                                <span className="guest-pill">Guest Visitor</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="prod-thumb-cell">
                            {evt.details?.image ? (
                              <img src={evt.details.image} alt="" className="prod-thumb-img" />
                            ) : (
                              <div className="prod-thumb-placeholder">💎</div>
                            )}
                            <div>
                              <strong className="prod-name-text">{evt.details?.productName || 'Jewellery Item'}</strong>
                              <span className="prod-category-tag">{evt.details?.category || 'Fine Jewellery'}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="variant-tag-luxury">{evt.details?.variant || 'Standard'}</span>
                        </td>
                        <td>₹{price.toLocaleString('en-IN')}</td>
                        <td>
                          <span className="qty-badge-round">{qty}</span>
                        </td>
                        <td className="total-cell-green">₹{total.toLocaleString('en-IN')}</td>
                        <td className="time-cell">{formatDateTime(evt.timestamp, evt.date)}</td>
                      </tr>
                    );
                  })}

                {cartEvents.length === 0 && (
                  <tr>
                    <td colSpan="7" className="empty-table-state">
                      🛒 No cart addition events recorded in this date range.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT 4: CATEGORY NAVIGATION TRACKER */}
      {activeTab === 'categories' && (
        <div className="analytics-card premium-card">
          <div className="analytics-card__header">
            <div>
              <h3>🗂️ Category Visitor Journeys & Popularity</h3>
              <p className="card-desc">Shows which visitor navigated to which category on the live website.</p>
            </div>
            <div className="search-bar-inline">
              <input
                type="text"
                placeholder="Search category or visitor..."
                value={searchCategoryQuery}
                onChange={(e) => setSearchCategoryQuery(e.target.value)}
                className="table-search-input"
              />
            </div>
          </div>

          {/* Popularity Visual Grid */}
          <div className="category-insights-grid">
            {categoryStats.map((item, idx) => (
              <div key={item.name} className="cat-stat-box premium-stat-box">
                <div className="cat-stat-header">
                  <span className="cat-stat-rank">#{idx + 1}</span>
                  <span className="cat-stat-count">{item.count} visits</span>
                </div>
                <strong className="cat-stat-name">{item.name}</strong>
                <div className="cat-stat-bar-track">
                  <div
                    className="cat-stat-bar-fill"
                    style={{ width: `${Math.min(100, item.percentage)}%` }}
                  />
                </div>
                <span className="cat-stat-percent">{item.percentage}% of category views</span>
              </div>
            ))}
          </div>

          {/* Detailed Visits Log */}
          <div className="table-responsive" style={{ marginTop: '20px' }}>
            <table className="analytics-table premium-table">
              <thead>
                <tr>
                  <th>Category Visited</th>
                  <th>Visitor Profile</th>
                  <th>Visitor Status</th>
                  <th>Visit Date & Time</th>
                </tr>
              </thead>
              <tbody>
                {categoryEvents
                  .filter((evt) => {
                    if (!searchCategoryQuery) return true;
                    const q = searchCategoryQuery.toLowerCase();
                    const cat = (evt.details?.categoryName || '').toLowerCase();
                    const uName = (evt.userName || '').toLowerCase();
                    const uEmail = (evt.userEmail || '').toLowerCase();
                    return cat.includes(q) || uName.includes(q) || uEmail.includes(q);
                  })
                  .map((evt) => (
                    <tr key={evt.id}>
                      <td>
                        <div className="category-cell-pill">
                          <span className="cat-icon">🗂️</span>
                          <strong>{evt.details?.categoryName || 'General Storefront'}</strong>
                        </div>
                      </td>
                      <td>
                        <div className="user-profile-cell">
                          <span className="user-avatar-circle">
                            {(evt.userName || 'G')[0].toUpperCase()}
                          </span>
                          <div>
                            <strong className="user-name-bold">{evt.userName || 'Guest Visitor'}</strong>
                            <span className="user-email-text">{evt.userEmail || 'guest@store.visitor'}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        {evt.isRegistered ? (
                          <span className="registered-pill">Registered Customer</span>
                        ) : (
                          <span className="guest-pill">Guest Visitor</span>
                        )}
                      </td>
                      <td className="time-cell">{formatDateTime(evt.timestamp, evt.date)}</td>
                    </tr>
                  ))}

                {categoryEvents.length === 0 && (
                  <tr>
                    <td colSpan="4" className="empty-table-state">
                      🗂️ No category visits recorded in this period.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT 5: LIVE EVENT STREAM */}
      {activeTab === 'stream' && (
        <div className="analytics-card premium-card">
          <div className="analytics-card__header">
            <div>
              <h3>⚡ Live Real-Time Website Activity Stream</h3>
              <p className="card-desc">Continuous Firestore onSnapshot stream of customer actions as they happen live on the store.</p>
            </div>
            <div className="live-status-pill">
              <span className="live-dot" />
              <span>Streaming Live</span>
            </div>
          </div>

          <div className="live-feed-list">
            {filteredEvents.map((evt) => {
              let icon = '⚡';
              let badgeText = 'Event';
              let badgeClass = 'event-tag--general';

              if (evt.type === 'add_to_cart') {
                icon = '🛒';
                badgeText = 'Add to Cart';
                badgeClass = 'event-tag--cart';
              } else if (evt.type === 'view_category') {
                icon = '🗂️';
                badgeText = 'Category Visit';
                badgeClass = 'event-tag--category';
              } else if (evt.type === 'sign_up') {
                icon = '👤';
                badgeText = 'New Account Created';
                badgeClass = 'event-tag--auth';
              } else if (evt.type === 'sign_in') {
                icon = '🔑';
                badgeText = 'Customer Sign-In';
                badgeClass = 'event-tag--auth';
              }

              return (
                <div key={evt.id} className="live-feed-item premium-feed-item">
                  <div className="feed-icon-col">{icon}</div>
                  <div className="feed-body-col">
                    <div className="feed-header-line">
                      <span className={`event-type-badge ${badgeClass}`}>{badgeText}</span>
                      <strong className="feed-user-name">{evt.userName || 'Guest Visitor'}</strong>
                      <span className="feed-user-email">({evt.userEmail || 'guest@store.visitor'})</span>
                    </div>

                    <div className="feed-details-line">
                      {evt.type === 'add_to_cart' && (
                        <span>
                          Added <strong>{evt.details?.quantity || 1}x {evt.details?.productName}</strong> ({evt.details?.variant || 'Standard'}) — ₹{Number(evt.details?.price || 0).toLocaleString('en-IN')}
                        </span>
                      )}
                      {evt.type === 'view_category' && (
                        <span>
                          Viewed collection <strong>{evt.details?.categoryName}</strong>
                        </span>
                      )}
                      {(evt.type === 'sign_up' || evt.type === 'sign_in') && (
                        <span>{evt.details?.message || 'Customer authentication action completed'}</span>
                      )}
                    </div>
                  </div>
                  <div className="feed-time-col">
                    {formatDateTime(evt.timestamp, evt.date)}
                  </div>
                </div>
              );
            })}

            {filteredEvents.length === 0 && (
              <div className="empty-table-state">
                ⚡ No live website events recorded in this date range.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LiveWebsiteAnalytics;
