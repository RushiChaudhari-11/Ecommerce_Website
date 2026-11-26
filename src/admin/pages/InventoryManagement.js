import React, { useState, useMemo } from 'react';
import { useAdmin } from '../AdminContext';
import OrderStatusBadge from '../components/OrderStatusBadge';
import './InventoryManagement.css';

export const InventoryManagement = () => {
  const { products, categories, inventoryLogs, adjustStock } = useAdmin();

  // Selected Category - EMPTY by default so products are NOT shown until user selects a category!
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [stockLevelFilter, setStockLevelFilter] = useState('All');
  const [activeTab, setActiveTab] = useState('stock-list'); // 'stock-list' or 'audit-logs'

  // Selected product for detailed stock, variants & history modal
  const [selectedProductId, setSelectedProductId] = useState(null);

  // Form states inside product detail modal for updating stock
  const [restockQty, setRestockQty] = useState(10);
  const [restockReason, setRestockReason] = useState('Jaipur Workshop Batch Restock');
  const [selectedVariantName, setSelectedVariantName] = useState('');
  const [isSubmittingRestock, setIsSubmittingRestock] = useState(false);

  // Live selected product object
  const selectedProduct = useMemo(() => {
    if (!selectedProductId) return null;
    return products.find((p) => String(p.id) === String(selectedProductId)) || null;
  }, [products, selectedProductId]);

  // Distinct Categories with product count
  const categoryOptions = useMemo(() => {
    const map = new Map();
    // 1. Categories from actual products
    (products || []).forEach((p) => {
      const cat = p.category ? p.category.trim() : 'Jewellery';
      map.set(cat, (map.get(cat) || 0) + 1);
    });
    // 2. Categories from admin category collection
    (categories || []).forEach((c) => {
      if (c.name && !map.has(c.name)) {
        map.set(c.name, 0);
      }
    });

    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [categories, products]);

  // Filtered products list ONLY for the selected category
  const filteredProducts = useMemo(() => {
    if (!selectedCategory) return [];

    return products.filter((p) => {
      const pCat = (p.category || '').trim().toLowerCase();
      const selCat = selectedCategory.trim().toLowerCase();
      const matchesCategory = pCat === selCat || pCat.includes(selCat);

      if (!matchesCategory) return false;

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.sku && p.sku.toLowerCase().includes(q));

      let matchesLevel = true;
      if (stockLevelFilter === 'Low') {
        matchesLevel = Number(p.stock) > 0 && Number(p.stock) <= 5;
      } else if (stockLevelFilter === 'Out') {
        matchesLevel = !p.stock || Number(p.stock) === 0;
      } else if (stockLevelFilter === 'Good') {
        matchesLevel = Number(p.stock) > 5;
      }

      return matchesSearch && matchesLevel;
    });
  }, [products, selectedCategory, searchQuery, stockLevelFilter]);

  // Product specific inventory history logs
  const productLogs = useMemo(() => {
    if (!selectedProduct) return [];
    const pId = String(selectedProduct.id);
    const pSku = String(selectedProduct.sku || '').toLowerCase();
    const pName = String(selectedProduct.name || '').toLowerCase();

    return inventoryLogs.filter((log) => {
      const matchId = log.productId && String(log.productId) === pId;
      const matchSku = pSku && log.sku && String(log.sku).toLowerCase() === pSku;
      const matchName = pName && log.productName && String(log.productName).toLowerCase() === pName;
      return matchId || matchSku || matchName;
    });
  }, [selectedProduct, inventoryLogs]);

  // Handle Update Stock / Restock Submission
  const handlePerformRestock = async (e) => {
    e.preventDefault();
    if (!selectedProduct) return;
    const qty = Number(restockQty);
    if (!qty || qty === 0) return;

    setIsSubmittingRestock(true);
    try {
      await adjustStock(
        selectedProduct.id,
        qty,
        restockReason || 'Stock Adjustment',
        selectedVariantName || null
      );
      setRestockQty(10);
    } catch (err) {
      console.warn('Stock update error:', err);
    } finally {
      setIsSubmittingRestock(false);
    }
  };

  // Inventory Metrics
  const totalStockUnits = products.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
  const totalInventoryValue = products.reduce(
    (sum, p) => sum + (Number(p.price) || 0) * (Number(p.stock) || 0),
    0
  );
  const lowStockCount = products.filter((p) => Number(p.stock) > 0 && Number(p.stock) <= 5).length;
  const outOfStockCount = products.filter((p) => !p.stock || Number(p.stock) === 0).length;

  return (
    <div className="admin-page inventory-mgmt-page">
      {/* Page Title */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Jaipur Warehouse & Inventory Cockpit</h1>
          <p className="admin-page-subtitle">
            Select a category to view its products, inspect stock status, view old stock changes history, and update stock.
          </p>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="inventory-summary-cards">
        <div className="inv-summary-card">
          <span className="inv-summary-label">Total Units on Hand</span>
          <strong className="inv-summary-val">{totalStockUnits.toLocaleString('en-IN')} units</strong>
          <span className="inv-summary-sub">Across {products.length} active SKUs</span>
        </div>
        <div className="inv-summary-card">
          <span className="inv-summary-label">Total Inventory Valuation</span>
          <strong className="inv-summary-val" style={{ color: '#d4af37' }}>
            ₹{totalInventoryValue.toLocaleString('en-IN')}
          </strong>
          <span className="inv-summary-sub">At current retail prices</span>
        </div>
        <div className="inv-summary-card">
          <span className="inv-summary-label">Low Stock Warnings (≤ 5)</span>
          <strong className="inv-summary-val" style={{ color: '#f59e0b' }}>
            {lowStockCount} Products
          </strong>
          <span className="inv-summary-sub">Urgent workshop restock required</span>
        </div>
        <div className="inv-summary-card">
          <span className="inv-summary-label">Out of Stock (0 units)</span>
          <strong className="inv-summary-val" style={{ color: '#f43f5e' }}>
            {outOfStockCount} Products
          </strong>
          <span className="inv-summary-sub">Currently unpurchasable</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-page-tabs-bar">
        <button
          className={`tab-btn ${activeTab === 'stock-list' ? 'active' : ''}`}
          onClick={() => setActiveTab('stock-list')}
        >
          📦 Product Stock by Category
        </button>
        <button
          className={`tab-btn ${activeTab === 'audit-logs' ? 'active' : ''}`}
          onClick={() => setActiveTab('audit-logs')}
        >
          📋 All Stock Movements & Audit Ledger ({inventoryLogs.length})
        </button>
      </div>

      {activeTab === 'stock-list' ? (
        <>
          {/* STEP 1: CATEGORY SELECTION CARD (Dedicated & Clear) */}
          <div className="inv-category-picker-card">
            <div className="inv-picker-header">
              <div className="inv-picker-title-group">
                <span className="inv-step-badge">STEP 1</span>
                <div>
                  <h3 className="inv-picker-title">Select Jewellery Category</h3>
                  <p className="inv-picker-sub">
                    Choose a category below to display only the products belonging to that category.
                  </p>
                </div>
              </div>

              {/* Quick Dropdown Selector */}
              <div className="inv-category-dropdown-box">
                <label>Category Dropdown:</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="inv-category-select"
                >
                  <option value="">-- Choose a Category to View Products --</option>
                  {categoryOptions.map((cat) => (
                    <option key={cat.name} value={cat.name}>
                      {cat.name} ({cat.count} products)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Clickable Category Pills / Tiles */}
            <div className="inv-category-tiles-grid">
              {categoryOptions.map((cat) => {
                const isSelected = selectedCategory === cat.name;
                return (
                  <button
                    key={cat.name}
                    className={`inv-category-tile ${isSelected ? 'inv-category-tile--selected' : ''}`}
                    onClick={() => setSelectedCategory(cat.name)}
                  >
                    <span className="inv-cat-icon">💎</span>
                    <div className="inv-cat-text">
                      <strong className="inv-cat-name">{cat.name}</strong>
                      <span className="inv-cat-count">{cat.count} products</span>
                    </div>
                    {isSelected && <span className="inv-cat-check">✓ Active</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 2: PRODUCTS DISPLAY (ONLY WHEN A CATEGORY IS SELECTED) */}
          {!selectedCategory ? (
            /* Prompt to select a category */
            <div className="inv-empty-category-prompt">
              <div className="inv-prompt-icon">📂</div>
              <h3>No Category Selected</h3>
              <p>
                Please select a jewellery category above to view its products, check in-stock status, and inspect or update stock history.
              </p>
            </div>
          ) : (
            /* Category Selected: Display Products Table */
            <div className="inv-category-products-container">
              {/* Category Active Bar with Search & Health Filter */}
              <div className="inv-active-cat-bar">
                <div className="inv-active-cat-info">
                  <span className="inv-active-label">Category:</span>
                  <span className="inv-active-name">{selectedCategory}</span>
                  <span className="inv-active-badge">{filteredProducts.length} Products Found</span>
                  <button
                    className="inv-switch-cat-btn"
                    onClick={() => setSelectedCategory('')}
                    title="Switch or deselect category"
                  >
                    ✕ Change Category
                  </button>
                </div>

                <div className="inv-filter-controls">
                  <div className="admin-search-box">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                      type="text"
                      placeholder={`Search in ${selectedCategory}...`}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    {searchQuery && (
                      <button className="search-clear-btn" onClick={() => setSearchQuery('')}>✕</button>
                    )}
                  </div>

                  <div className="filter-group">
                    <label>Stock Status:</label>
                    <select
                      value={stockLevelFilter}
                      onChange={(e) => setStockLevelFilter(e.target.value)}
                      className="admin-select"
                    >
                      <option value="All">All Statuses</option>
                      <option value="Good">In Stock (&gt; 5)</option>
                      <option value="Low">Low Stock (1-5)</option>
                      <option value="Out">Out of Stock (0)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Products Table */}
              <div className="admin-table-container">
                <div className="admin-table-responsive">
                  <table className="admin-table inv-clickable-table">
                    <thead>
                      <tr>
                        <th style={{ width: '64px' }}>Image</th>
                        <th>Product & SKU</th>
                        <th>Category</th>
                        <th>Selling Price</th>
                        <th>Stock Units</th>
                        <th>Availability</th>
                        <th>Variants</th>
                        <th style={{ width: '220px', textAlign: 'center' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((p) => {
                        const hasVariants = Array.isArray(p.variants) && p.variants.length > 0;
                        const isOutOfStock = !p.stock || Number(p.stock) === 0;
                        const isLowStock = Number(p.stock) > 0 && Number(p.stock) <= 5;

                        return (
                          <tr
                            key={p.id}
                            className="inv-product-row"
                            onClick={() => setSelectedProductId(p.id)}
                            title="Click product to view stock history and update stock"
                          >
                            <td>
                              <div className="inv-thumb-wrap">
                                <img
                                  src={p.image || (p.images && p.images[0]) || '/images/products/phulwari-choker-set.jpg'}
                                  alt={p.name}
                                  className="inv-thumb"
                                  onError={(e) => {
                                    e.target.src = '/images/products/phulwari-choker-set.jpg';
                                  }}
                                />
                              </div>
                            </td>
                            <td>
                              <div className="inv-prod-info">
                                <strong>{p.name}</strong>
                                <span className="sku-sub">{p.sku || `VOY-JW-${p.id}`}</span>
                              </div>
                            </td>
                            <td>
                              <span className="category-pill">{p.category || selectedCategory}</span>
                            </td>
                            <td>
                              <strong className="price-bold">₹{Number(p.price || 0).toLocaleString('en-IN')}</strong>
                            </td>
                            <td>
                              <span
                                className={`stock-number-pill ${
                                  isOutOfStock ? 'stock-empty' : isLowStock ? 'stock-low' : 'stock-good'
                                }`}
                              >
                                {p.stock} units
                              </span>
                            </td>
                            <td>
                              <OrderStatusBadge status={isOutOfStock ? 'Out of Stock' : isLowStock ? 'Low Stock' : 'In Stock'} />
                            </td>
                            <td>
                              {hasVariants ? (
                                <span className="inv-variant-badge">
                                  ✨ {p.variants.length} Variants
                                </span>
                              ) : (
                                <span className="inv-single-tag">Standard Item</span>
                              )}
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <button
                                className="inv-inspect-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedProductId(p.id);
                                }}
                              >
                                <span>📊 View History & Update Stock ➔</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}

                      {filteredProducts.length === 0 && (
                        <tr>
                          <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                            📦 No products found in category "{selectedCategory}".
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Audit Logs Tab */
        <div className="admin-table-container">
          <div className="admin-table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Product Name</th>
                  <th>SKU</th>
                  <th>Adjustment</th>
                  <th>Old Stock</th>
                  <th>New Stock</th>
                  <th>Variant</th>
                  <th>Reason / Event</th>
                  <th>Staff Member</th>
                </tr>
              </thead>
              <tbody>
                {inventoryLogs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <span className="text-muted">{log.date}</span>
                    </td>
                    <td>
                      <strong>{log.productName}</strong>
                    </td>
                    <td>
                      <code className="slug-code">{log.sku}</code>
                    </td>
                    <td>
                      <span className={`log-change-badge ${String(log.change || '').startsWith('+') ? 'change-plus' : 'change-minus'}`}>
                        {log.change}
                      </span>
                    </td>
                    <td>{log.previousStock !== undefined ? `${log.previousStock} units` : '—'}</td>
                    <td>
                      <strong>{log.newStock !== undefined ? `${log.newStock} units` : '—'}</strong>
                    </td>
                    <td>
                      <span className="variant-tag">{log.variant || 'Standard'}</span>
                    </td>
                    <td>
                      <span className="log-reason-pill">{log.reason}</span>
                    </td>
                    <td>
                      <span className="log-user">{log.user}</span>
                    </td>
                  </tr>
                ))}
                {inventoryLogs.length === 0 && (
                  <tr>
                    <td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                      📋 No inventory logs recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= PRODUCT DETAILS, HISTORY & UPDATE STOCK MODAL ================= */}
      {selectedProduct && (
        <div className="inv-modal-backdrop" onClick={() => setSelectedProductId(null)}>
          <div className="inv-modal-card" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="inv-modal-header">
              <div className="inv-modal-header-info">
                <img
                  src={selectedProduct.image || (selectedProduct.images && selectedProduct.images[0]) || '/images/products/phulwari-choker-set.jpg'}
                  alt={selectedProduct.name}
                  className="inv-modal-header-thumb"
                  onError={(e) => {
                    e.target.src = '/images/products/phulwari-choker-set.jpg';
                  }}
                />
                <div>
                  <div className="inv-modal-title-row">
                    <h2>{selectedProduct.name}</h2>
                    <span className="inv-modal-category-tag">{selectedProduct.category || selectedCategory || 'Jewellery'}</span>
                  </div>
                  <div className="inv-modal-meta-row">
                    <span className="sku-sub">SKU: {selectedProduct.sku || `VOY-JW-${selectedProduct.id}`}</span>
                    <span>•</span>
                    <strong className="price-bold">₹{Number(selectedProduct.price || 0).toLocaleString('en-IN')}</strong>
                  </div>
                </div>
              </div>
              <button
                className="inv-modal-close-btn"
                onClick={() => setSelectedProductId(null)}
                title="Close Window"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="inv-modal-body">
              {/* Top Stock Overview Cards */}
              <div className="inv-detail-kpi-grid">
                <div className="inv-detail-kpi-box">
                  <span className="inv-detail-kpi-label">Current Stock Available</span>
                  <strong className="inv-detail-kpi-val">{selectedProduct.stock} units</strong>
                  <span className="inv-detail-kpi-sub">Total units currently in warehouse</span>
                </div>

                <div className="inv-detail-kpi-box">
                  <span className="inv-detail-kpi-label">Availability Status</span>
                  <div style={{ marginTop: '4px' }}>
                    <OrderStatusBadge
                      status={
                        !selectedProduct.stock || Number(selectedProduct.stock) === 0
                          ? 'Out of Stock'
                          : Number(selectedProduct.stock) <= 5
                          ? 'Low Stock'
                          : 'In Stock'
                      }
                    />
                  </div>
                  <span className="inv-detail-kpi-sub">
                    {Number(selectedProduct.stock) > 0 ? 'Purchasable by live shoppers' : 'Sold out on storefront'}
                  </span>
                </div>

                <div className="inv-detail-kpi-box">
                  <span className="inv-detail-kpi-label">Total Product Valuation</span>
                  <strong className="inv-detail-kpi-val" style={{ color: '#c87b62' }}>
                    ₹{(Number(selectedProduct.price || 0) * Number(selectedProduct.stock || 0)).toLocaleString('en-IN')}
                  </strong>
                  <span className="inv-detail-kpi-sub">Stock × Selling Price</span>
                </div>
              </div>

              {/* 1. STOCK UPDATE OPTION ("update cha option") */}
              <div className="inv-modal-section inv-adjust-tool-section">
                <div className="inv-section-title-row">
                  <h3>⚡ Update Product Stock</h3>
                  <span className="inv-section-hint">
                    Add new restock quantity or deduct stock. Automatically updates Cloud Firestore and writes to history log.
                  </span>
                </div>

                <form onSubmit={handlePerformRestock} className="inv-adjust-form">
                  <div className="inv-form-grid">
                    {Array.isArray(selectedProduct.variants) && selectedProduct.variants.length > 0 && (
                      <div className="inv-form-group">
                        <label>Target Variant:</label>
                        <select
                          value={selectedVariantName}
                          onChange={(e) => setSelectedVariantName(e.target.value)}
                          className="admin-select"
                        >
                          <option value="">All Variants (Proportional Restock)</option>
                          {selectedProduct.variants.map((v, i) => {
                            const name = typeof v === 'object' ? v.name : v;
                            const qty = typeof v === 'object' && v.quantity !== undefined ? v.quantity : selectedProduct.stock;
                            return (
                              <option key={i} value={name}>
                                {name} (Current: {qty} units)
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    )}

                    <div className="inv-form-group">
                      <label>Quantity to Add / Adjust:</label>
                      <div className="inv-quick-qty-group">
                        <input
                          type="number"
                          value={restockQty}
                          onChange={(e) => setRestockQty(parseInt(e.target.value, 10) || 0)}
                          className="inv-qty-input"
                          placeholder="e.g. 10"
                          required
                        />
                        <button
                          type="button"
                          className="inv-quick-pill"
                          onClick={() => setRestockQty(5)}
                        >
                          +5
                        </button>
                        <button
                          type="button"
                          className="inv-quick-pill"
                          onClick={() => setRestockQty(10)}
                        >
                          +10
                        </button>
                        <button
                          type="button"
                          className="inv-quick-pill"
                          onClick={() => setRestockQty(25)}
                        >
                          +25
                        </button>
                        <button
                          type="button"
                          className="inv-quick-pill"
                          onClick={() => setRestockQty(50)}
                        >
                          +50
                        </button>
                        <button
                          type="button"
                          className="inv-quick-pill inv-quick-pill--minus"
                          onClick={() => setRestockQty(-1)}
                          title="Reduce 1 unit"
                        >
                          -1
                        </button>
                      </div>
                    </div>

                    <div className="inv-form-group">
                      <label>Reason / Note for Stock Change:</label>
                      <input
                        type="text"
                        value={restockReason}
                        onChange={(e) => setRestockReason(e.target.value)}
                        className="inv-reason-input"
                        placeholder="e.g. Jaipur Workshop batch delivery, physical recount..."
                        required
                      />
                    </div>
                  </div>

                  <div className="inv-form-actions">
                    <button
                      type="submit"
                      disabled={isSubmittingRestock || !restockQty}
                      className="admin-btn admin-btn--primary inv-submit-btn"
                    >
                      {isSubmittingRestock ? (
                        <span>Updating Stock...</span>
                      ) : (
                        <span>
                          ✓ Update Stock & Record in History ({restockQty >= 0 ? `+${restockQty}` : restockQty} units)
                        </span>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* 2. COMPLETE STOCK HISTORY ("old stock kadhi kadhi change kela ani kiti kela") */}
              <div className="inv-modal-section">
                <div className="inv-section-title-row">
                  <h3>📜 Stock Change History (Old Stock & Adjustments Ledger)</h3>
                  <span className="inv-section-hint">
                    Chronological history of when old stock was changed, previous stock, quantity adjusted, and resulting new stock.
                  </span>
                </div>

                <div className="inv-history-table-wrap">
                  <table className="inv-history-table">
                    <thead>
                      <tr>
                        <th>Date & Time ("Kadhi Change Kela")</th>
                        <th>Old Stock ("Pahili Kiti Hoti")</th>
                        <th>Quantity Changed ("Kiti Change Kela")</th>
                        <th>New Stock ("Atta Kiti Ahe")</th>
                        <th>Variant</th>
                        <th>Reason / Event</th>
                        <th>Action By</th>
                      </tr>
                    </thead>
                    <tbody>
                      {productLogs.map((log) => {
                        const changeStr = String(log.change || '');
                        const isPlus = changeStr.startsWith('+');

                        return (
                          <tr key={log.id}>
                            <td>
                              <span className="inv-log-date">{log.date || 'Recorded'}</span>
                            </td>
                            <td>
                              <span className="inv-prev-stock-val">
                                {log.previousStock !== undefined ? `${log.previousStock} units` : '—'}
                              </span>
                            </td>
                            <td>
                              <span className={`log-change-badge ${isPlus ? 'change-plus' : 'change-minus'}`}>
                                {isPlus ? `▲ ${changeStr}` : `▼ ${changeStr}`}
                              </span>
                            </td>
                            <td>
                              <strong className="inv-new-stock-val">
                                {log.newStock !== undefined ? `${log.newStock} units` : `${selectedProduct.stock} units`}
                              </strong>
                            </td>
                            <td>
                              <span className="variant-tag">{log.variant || 'All / Standard'}</span>
                            </td>
                            <td>
                              <span className="log-reason-pill">{log.reason || 'Stock Update'}</span>
                            </td>
                            <td>
                              <span className="log-user">{log.user || 'Admin'}</span>
                            </td>
                          </tr>
                        );
                      })}

                      {/* If no logs exist yet, show initial catalog baseline entry */}
                      {productLogs.length === 0 && (
                        <tr>
                          <td>
                            <span className="inv-log-date">Product Catalog Setup</span>
                          </td>
                          <td>
                            <span className="inv-prev-stock-val">0 units</span>
                          </td>
                          <td>
                            <span className="log-change-badge change-plus">▲ +{selectedProduct.stock}</span>
                          </td>
                          <td>
                            <strong className="inv-new-stock-val">{selectedProduct.stock} units</strong>
                          </td>
                          <td>
                            <span className="variant-tag">All / Standard</span>
                          </td>
                          <td>
                            <span className="log-reason-pill">Initial Catalog Stock Baseline</span>
                          </td>
                          <td>
                            <span className="log-user">System / Admin</span>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 3. VARIANTS BREAKDOWN (IF VARIANTS EXIST) */}
              {Array.isArray(selectedProduct.variants) && selectedProduct.variants.length > 0 && (
                <div className="inv-modal-section">
                  <div className="inv-section-title-row">
                    <h3>💎 Product Variants Breakdown</h3>
                    <span className="inv-section-hint">
                      Individual variants with their respective prices and stock availability.
                    </span>
                  </div>

                  <div className="inv-variants-table-wrap">
                    <table className="inv-variants-table">
                      <thead>
                        <tr>
                          <th>Variant Name</th>
                          <th>Price</th>
                          <th>Stock Units</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedProduct.variants.map((v, idx) => {
                          const vName = typeof v === 'object' ? v.name : v;
                          const vPrice = typeof v === 'object' && v.price ? Number(v.price) : Number(selectedProduct.price);
                          const vQty = typeof v === 'object' && v.quantity !== undefined ? Number(v.quantity) : Number(selectedProduct.stock);
                          const isVInStock = vQty > 0;

                          return (
                            <tr key={idx}>
                              <td>
                                <strong className="variant-name-bold">✨ {vName}</strong>
                              </td>
                              <td>₹{vPrice.toLocaleString('en-IN')}</td>
                              <td>
                                <span className={`stock-number-pill ${vQty <= 0 ? 'stock-empty' : vQty <= 5 ? 'stock-low' : 'stock-good'}`}>
                                  {vQty} units
                                </span>
                              </td>
                              <td>
                                <span className={`status-badge status--${isVInStock ? 'active' : 'inactive'}`}>
                                  ● {isVInStock ? 'In Stock' : 'Out of Stock'}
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
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryManagement;
