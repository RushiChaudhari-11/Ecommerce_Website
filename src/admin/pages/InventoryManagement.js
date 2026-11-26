import React, { useState, useMemo, useEffect } from 'react';
import { useAdmin } from '../AdminContext';
import OrderStatusBadge from '../components/OrderStatusBadge';
import './InventoryManagement.css';

export const InventoryManagement = () => {
  const { products, categories, inventoryLogs } = useAdmin();

  // Selected Category - EMPTY by default so products are NOT shown until user selects a category!
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [stockLevelFilter, setStockLevelFilter] = useState('All');
  const [activeTab, setActiveTab] = useState('stock-list'); // 'stock-list' or 'audit-logs'

  // Selected product for detailed stock, variants & history modal
  const [selectedProductId, setSelectedProductId] = useState(null);

  // Selected Variant inside modal (when product has variations)
  const [selectedVariantName, setSelectedVariantName] = useState('');

  // Live selected product object
  const selectedProduct = useMemo(() => {
    if (!selectedProductId) return null;
    return products.find((p) => String(p.id) === String(selectedProductId)) || null;
  }, [products, selectedProductId]);

  // When a product is selected, initialize selectedVariantName to the first variant if available
  useEffect(() => {
    if (selectedProduct && Array.isArray(selectedProduct.variants) && selectedProduct.variants.length > 0) {
      const first = selectedProduct.variants[0];
      const firstName = typeof first === 'object' ? first.name : first;
      setSelectedVariantName(firstName);
    } else {
      setSelectedVariantName('');
    }
  }, [selectedProduct]);

  // Current active variant object if product has variants
  const activeVariantObj = useMemo(() => {
    if (!selectedProduct || !Array.isArray(selectedProduct.variants) || selectedProduct.variants.length === 0) {
      return null;
    }
    const found = selectedProduct.variants.find((v) => {
      const name = typeof v === 'object' ? v.name : v;
      return name === selectedVariantName;
    });
    if (!found) {
      const first = selectedProduct.variants[0];
      return typeof first === 'object' ? first : { name: first, quantity: selectedProduct.stock, price: selectedProduct.price };
    }
    return typeof found === 'object' ? found : { name: found, quantity: selectedProduct.stock, price: selectedProduct.price };
  }, [selectedProduct, selectedVariantName]);

  // Distinct Categories with product count
  const categoryOptions = useMemo(() => {
    const map = new Map();
    (products || []).forEach((p) => {
      const cat = p.category ? p.category.trim() : 'Jewellery';
      map.set(cat, (map.get(cat) || 0) + 1);
    });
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
    const pSku = String(selectedProduct.sku || '').toLowerCase().trim();
    const pName = String(selectedProduct.name || '').toLowerCase().trim();

    return inventoryLogs.filter((log) => {
      const logPId = log.productId ? String(log.productId) : '';
      const logSku = log.sku ? String(log.sku).toLowerCase().trim() : '';
      const logName = log.productName ? String(log.productName).toLowerCase().trim() : '';

      if (logPId && pId && logPId === pId) return true;
      if (logSku && pSku && logSku === pSku) return true;
      if (!logPId && !logSku && logName && pName && logName === pName) return true;
      return false;
    });
  }, [selectedProduct, inventoryLogs]);

  // Filter logs strictly for the selected variant (or direct product logs if no variant)
  const displayedHistoryLogs = useMemo(() => {
    if (!selectedProduct) return [];
    if (selectedVariantName) {
      const targetVar = selectedVariantName.trim().toLowerCase();
      // Strictly return only logs for this specific variant - no generic fallback
      const variantLogs = productLogs.filter((log) => {
        if (!log.variant) return false;
        const logVar = log.variant.trim().toLowerCase();
        return logVar === targetVar;
      });

      if (variantLogs.length > 0) {
        return variantLogs;
      }

      // If no logs recorded yet in database for this specific variant, show current stock entry
      if (activeVariantObj) {
        const currentQty = activeVariantObj.quantity !== undefined
          ? Number(activeVariantObj.quantity)
          : Number(selectedProduct.stock) || 0;
        return [
          {
            id: `init-${selectedProduct.id}-${selectedVariantName}`,
            date: selectedProduct.createdAt
              ? new Date(selectedProduct.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
              : new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
            previousStock: 0,
            change: `+${currentQty}`,
            newStock: currentQty,
            variant: selectedVariantName,
            reason: 'Variant Current Catalog Stock',
            user: 'Admin / Product Setup',
          },
        ];
      }
      return [];
    }

    // If product has no variants, show product-level logs
    const prodLogs = productLogs.filter((log) => {
      if (!log.variant) return true;
      const lv = log.variant.trim().toLowerCase();
      return lv === 'standard' || lv === 'all' || lv === 'all / standard';
    });

    if (prodLogs.length > 0) {
      return prodLogs;
    }

    if (selectedProduct) {
      const currentQty = Number(selectedProduct.stock) || 0;
      return [
        {
          id: `init-${selectedProduct.id}-std`,
          date: selectedProduct.createdAt
            ? new Date(selectedProduct.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
            : new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
          previousStock: 0,
          change: `+${currentQty}`,
          newStock: currentQty,
          variant: 'Standard',
          reason: 'Initial Product Stock',
          user: 'Admin / Product Setup',
        },
      ];
    }

    return [];
  }, [productLogs, selectedVariantName, selectedProduct, activeVariantObj]);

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
            Select a category to view its products, inspect variant options, check live stock, and review accurate change history.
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
                                <span>📊 View Stock & History ➔</span>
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

      {/* ================= PRODUCT DETAILS, VARIANT SELECTOR & HISTORY MODAL ================= */}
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
                    <span>•</span>
                    <span className="total-stock-header-pill">Total Stock: {selectedProduct.stock} units</span>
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
              {/* ================= VARIANT SELECTION (IF PRODUCT HAS VARIANTS) ================= */}
              {Array.isArray(selectedProduct.variants) && selectedProduct.variants.length > 0 ? (
                <div className="inv-modal-section inv-variant-selector-card">
                  <div className="inv-section-title-row">
                    <h3>💎 Select Variant</h3>
                    <span className="inv-section-hint">
                      Click a variant below to see its specific stock units and inspect real-time change history.
                    </span>
                  </div>

                  {/* Variant Selection Tabs / Pills */}
                  <div className="inv-variant-pills-row">
                    {selectedProduct.variants.map((v, i) => {
                      const vName = typeof v === 'object' ? v.name : v;
                      const vPrice = typeof v === 'object' && v.price ? Number(v.price) : Number(selectedProduct.price);
                      const vQty = typeof v === 'object' && v.quantity !== undefined ? Number(v.quantity) : Number(selectedProduct.stock);
                      const isSelected = selectedVariantName === vName;

                      return (
                        <button
                          key={i}
                          type="button"
                          className={`inv-variant-choice-btn ${isSelected ? 'inv-variant-choice-btn--active' : ''}`}
                          onClick={() => setSelectedVariantName(vName)}
                        >
                          <span className="inv-var-choice-name">✨ {vName}</span>
                          <span className="inv-var-choice-meta">₹{vPrice.toLocaleString('en-IN')} • {vQty} units</span>
                          {isSelected && <span className="inv-var-choice-active-dot" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Variant Highlight Box */}
                  {activeVariantObj && (
                    <div className="inv-selected-variant-focus-box">
                      <div className="focus-box-left">
                        <span className="focus-badge">SELECTED VARIANT</span>
                        <h4 className="focus-name">{activeVariantObj.name || selectedVariantName}</h4>
                        <div className="focus-meta-tags">
                          <span className="focus-price">Price: ₹{Number(activeVariantObj.price || selectedProduct.price).toLocaleString('en-IN')}</span>
                          <span className={`stock-number-pill ${(Number(activeVariantObj.quantity) || 0) <= 0 ? 'stock-empty' : (Number(activeVariantObj.quantity) || 0) <= 5 ? 'stock-low' : 'stock-good'}`}>
                            {activeVariantObj.quantity !== undefined ? activeVariantObj.quantity : selectedProduct.stock} units in stock
                          </span>
                        </div>
                      </div>
                      <div className="focus-box-right">
                        <OrderStatusBadge status={(Number(activeVariantObj.quantity) || 0) > 0 ? 'In Stock' : 'Out of Stock'} />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* ================= NO VARIANTS: DIRECT PRODUCT STOCK ================= */
                <div className="inv-modal-section">
                  {/* Top Stock Overview Cards for Single Product */}
                  <div className="inv-detail-kpi-grid">
                    <div className="inv-detail-kpi-box">
                      <span className="inv-detail-kpi-label">Current Stock Available</span>
                      <strong className="inv-detail-kpi-val">{selectedProduct.stock} units</strong>
                      <span className="inv-detail-kpi-sub">Standard item warehouse stock</span>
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
                        {Number(selectedProduct.stock) > 0 ? 'Purchasable on store' : 'Sold out'}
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
                </div>
              )}

              {/* ================= STOCK HISTORY LEDGER ================= */}
              <div className="inv-modal-section">
                <div className="inv-section-title-row">
                  <h3>
                    📜 Stock Change History{' '}
                    {selectedVariantName ? `(Variant: "${selectedVariantName}")` : '(Product Ledger)'}
                  </h3>
                  <span className="inv-section-hint">
                    Chronological history of when old stock was changed, previous stock, quantity adjusted, and new stock.
                  </span>
                </div>

                <div className="inv-history-table-wrap">
                  <table className="inv-history-table">
                    <thead>
                      <tr>
                        <th>Date & Time</th>
                        <th>Previous Stock</th>
                        <th>Quantity Adjusted</th>
                        <th>New Stock</th>
                        <th>Variant</th>
                        <th>Reason / Event</th>
                        <th>Action By</th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayedHistoryLogs.map((log) => {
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
                              <span className="variant-tag">{log.variant || 'Standard'}</span>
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

                      {displayedHistoryLogs.length === 0 && (
                        <tr>
                          <td colSpan="7" style={{ textAlign: 'center', padding: '36px 16px', color: '#94a3b8', fontSize: '13px' }}>
                            No stock changes recorded for {selectedVariantName ? `variant "${selectedVariantName}"` : 'this product'}.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryManagement;
