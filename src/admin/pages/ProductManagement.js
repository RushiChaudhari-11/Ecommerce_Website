import React, { useState, useMemo } from 'react';
import { useAdmin } from '../AdminContext';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import OrderStatusBadge from '../components/OrderStatusBadge';
import { uploadImageToStorage, compressImageToDataUrl, ensureSafeDataUrlSize } from '../../services/storageService';
import './ProductManagement.css';

const DEFAULT_CATEGORIES = [
  'Jewellery Sets',
  'Earrings',
  'Rings',
  'Bangles & Bracelet',
  'Pendants',
  'Mangalsutra',
  'Silver Jewellery',
  'Lab Grown Diamonds',
  'Hair Accessory',
  'Nose Pin',
  'Bags',
  'Watches',
  'Men Jewellery',
];

export const ProductManagement = () => {
  const { products, categories, addProduct, updateProduct, deleteProduct, clearAllProducts } = useAdmin();

  // Combine categories from Firestore with default store categories
  const allCategoryOptions = useMemo(() => {
    const list = (categories || []).map((c) => c.name).filter(Boolean);
    DEFAULT_CATEGORIES.forEach((cat) => {
      if (!list.includes(cat)) list.push(cat);
    });
    return list;
  }, [categories]);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStockFilter, setSelectedStockFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // Modals State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProductId, setDeletingProductId] = useState(null);

  // Form State
  const initialFormState = {
    name: '',
    category: 'Jewellery Sets',
    sku: '',
    barcode: '',
    price: '',
    originalPrice: '',
    stock: 15,
    image: '',
    secondaryImage: '',
    description: '',
    material: 'Brass with 22k Gold / Oxidised Silver Micron Plating',
    weight: '35 grams',
    closure: 'Adjustable Dori / Push Back',
    gemstone: 'Kundan & Synthetic Pearls',
    occasion: 'Festive & Bridal Wear',
    isFeatured: false,
    isNewArrival: true,
    isBestSeller: false,
    badge: '',
    variantType: 'Finish',
    variants: [],
  };

  const [formData, setFormData] = useState(initialFormState);
  const [imagePreview, setImagePreview] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  // Open Add Modal
  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormData(initialFormState);
    setImagePreview('');
    setSelectedFile(null);
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (prod) => {
    setEditingProduct(prod);
    setFormData({
      name: prod.name || '',
      category: prod.category || 'Jewellery Sets',
      sku: prod.sku || `VOY-JW-${prod.id}`,
      barcode: prod.barcode || `890${Math.floor(100000000 + Math.random() * 900000000)}`,
      price: prod.price || '',
      originalPrice: prod.originalPrice || '',
      stock: prod.stock !== undefined ? prod.stock : 10,
      image: prod.image || '',
      secondaryImage: prod.secondaryImage || '',
      description: prod.description || '',
      material: prod.material || 'Brass Alloy with Micron Plating',
      weight: prod.weight || '30g',
      closure: prod.closure || 'Adjustable Dori',
      gemstone: prod.gemstone || 'Kundan',
      occasion: prod.occasion || 'Wedding & Festive',
      isFeatured: !!prod.isFeatured,
      isNewArrival: !!prod.isNewArrival,
      isBestSeller: !!prod.isBestSeller,
      badge: prod.badge || '',
      variantType: prod.variantType || 'Finish',
      variants: Array.isArray(prod.variants) && prod.variants.length > 0
        ? prod.variants.map((v, i) => {
            const qty = v.quantity !== undefined ? Number(v.quantity) : (v.stock !== undefined ? Number(v.stock) : 10);
            return {
              id: v.id || `v-${i + 1}`,
              name: typeof v === 'string' ? v : (v.name || ''),
              price: v.price !== undefined ? v.price : '',
              quantity: qty,
              inStock: v.inStock !== false && qty > 0,
            };
          })
        : [],
    });
    setImagePreview(prod.image || '');
    setSelectedFile(null);
    setIsModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Variant Helper Functions
  const handleAddVariant = (name = '', quantity = 10, price = '') => {
    setFormData((prev) => ({
      ...prev,
      variants: [
        ...(prev.variants || []),
        {
          id: `v-${Date.now()}-${(prev.variants || []).length + 1}`,
          name,
          price: price !== '' ? Number(price) : (prev.price ? Number(prev.price) : ''),
          quantity: Number(quantity) >= 0 ? Number(quantity) : 10,
          inStock: Number(quantity) > 0,
        },
      ],
    }));
  };

  const handleRemoveVariant = (index) => {
    setFormData((prev) => ({
      ...prev,
      variants: (prev.variants || []).filter((_, idx) => idx !== index),
    }));
  };

  const handleVariantChange = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...(prev.variants || [])];
      if (updated[index]) {
        let val = value;
        if (field === 'quantity') {
          val = Math.max(0, parseInt(value, 10) || 0);
          updated[index] = {
            ...updated[index],
            quantity: val,
            inStock: val > 0,
          };
        } else if (field === 'price') {
          val = value === '' ? '' : Math.max(0, Number(value));
          updated[index] = {
            ...updated[index],
            price: val,
          };
        } else if (field === 'inStock') {
          updated[index] = {
            ...updated[index],
            inStock: Boolean(val),
          };
        } else {
          updated[index] = {
            ...updated[index],
            [field]: val,
          };
        }
      }
      return { ...prev, variants: updated };
    });
  };

  // Auto calculate total variant stock sum
  const totalVariantStock = useMemo(() => {
    if (!formData.variants || formData.variants.length === 0) return 0;
    return formData.variants.reduce((sum, v) => sum + (Number(v.quantity) || 0), 0);
  }, [formData.variants]);

  // Auto calculate discount
  const calculatedDiscount = useMemo(() => {
    const p = Number(formData.price);
    const orig = Number(formData.originalPrice);
    if (orig && p && orig > p) {
      return `${Math.round(((orig - p) / orig) * 100)}%`;
    }
    return '0%';
  }, [formData.price, formData.originalPrice]);

  // Instant Image Upload & In-Memory Compression Handler
  const handleImageFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      try {
        const compressed = await compressImageToDataUrl(file);
        if (compressed) {
          setImagePreview(compressed);
          setFormData((prev) => ({ ...prev, image: compressed }));
        }
      } catch (err) {
        console.warn('Local compression notice:', err);
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result);
          setFormData((prev) => ({ ...prev, image: reader.result }));
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert('Please enter a product name.');
      return;
    }
    if (!formData.price && formData.price !== 0) {
      alert('Please enter selling price.');
      return;
    }

    try {
      setIsUploading(true);
      let finalImageUrl = formData.image || imagePreview || '/images/products/phulwari-choker-set.jpg';

      // If an image file was selected and not yet converted to data URL
      if (selectedFile && (!finalImageUrl || finalImageUrl.startsWith('/images/'))) {
        try {
          const uploadedUrl = await uploadImageToStorage(selectedFile, 'products');
          if (uploadedUrl) {
            finalImageUrl = uploadedUrl;
          }
        } catch (uploadError) {
          console.warn('Image processing notice:', uploadError);
          if (imagePreview) {
            finalImageUrl = imagePreview;
          }
        }
      }

      // Ensure image data URL is strictly safe (<150KB) to guarantee never exceeding Firestore's 1MB limit
      finalImageUrl = await ensureSafeDataUrlSize(finalImageUrl);

      const price = Number(formData.price) || 0;
      const originalPrice = Number(formData.originalPrice) || Math.round(price * 1.4);
      const discount = originalPrice > price ? `${Math.round(((originalPrice - price) / originalPrice) * 100)}%` : '0%';

      // Clean and sanitize variants list
      const cleanVariants = (formData.variants || [])
        .filter((v) => v && v.name && v.name.trim().length > 0)
        .map((v, index) => {
          const qty = v.quantity !== undefined ? Number(v.quantity) : 10;
          const varPrice = v.price !== undefined && v.price !== '' ? Number(v.price) : price;
          return {
            id: v.id || `v-${index + 1}`,
            name: v.name.trim(),
            price: varPrice > 0 ? varPrice : price,
            quantity: qty >= 0 ? qty : 0,
            inStock: v.inStock !== false && qty > 0,
          };
        });

      // Calculate total stock:
      // If product has variants, total stock is sum of all variant quantities
      // If product has NO variants, use formData.stock
      const hasVariants = cleanVariants.length > 0;
      const finalStock = hasVariants
        ? cleanVariants.reduce((sum, v) => sum + (v.quantity || 0), 0)
        : (Number(formData.stock) || 0);

      const payload = {
        ...formData,
        name: formData.name.trim(),
        category: formData.category || 'Jewellery Sets',
        price,
        originalPrice,
        discount,
        stock: finalStock,
        variantType: hasVariants ? (formData.variantType ? formData.variantType.trim() : 'Finish') : '',
        variants: cleanVariants,
        image: finalImageUrl,
        secondaryImage: formData.secondaryImage || finalImageUrl,
        badge: formData.isBestSeller ? 'BESTSELLER' : formData.isNewArrival ? 'NEW' : (formData.badge || ''),
        status: finalStock > 0 ? 'In Stock' : 'Out of Stock',
      };

      if (editingProduct) {
        await updateProduct(editingProduct.id, payload);
      } else {
        await addProduct(payload);
      }
      setIsModalOpen(false);
      setSelectedFile(null);
    } catch (saveError) {
      console.error('Error saving product:', saveError);
      alert('Error saving product: ' + (saveError.message || saveError));
    } finally {
      setIsUploading(false);
    }
  };

  // Filter & Search Logic
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        const query = searchQuery.trim().toLowerCase();
        const matchesQuery =
          !query ||
          (p.name && p.name.toLowerCase().includes(query)) ||
          (p.sku && p.sku.toLowerCase().includes(query)) ||
          (p.category && p.category.toLowerCase().includes(query));

        const matchesCat =
          selectedCategory === 'All' ||
          (p.category && p.category.toLowerCase().includes(selectedCategory.toLowerCase()));

        let matchesStock = true;
        if (selectedStockFilter === 'In Stock') {
          matchesStock = p.stock > 5;
        } else if (selectedStockFilter === 'Low Stock') {
          matchesStock = p.stock > 0 && p.stock <= 5;
        } else if (selectedStockFilter === 'Out of Stock') {
          matchesStock = !p.stock || p.stock === 0;
        }

        return matchesQuery && matchesCat && matchesStock;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'stock-low') return a.stock - b.stock;
        if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
        return (b.id || 0) - (a.id || 0); // newest first
      });
  }, [products, searchQuery, selectedCategory, selectedStockFilter, sortBy]);

  return (
    <div className="admin-page product-mgmt-page">
      {/* Page Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Product Catalog Management</h1>
          <p className="admin-page-subtitle">
            Manage jewellery inventory, specs, high-resolution imagery, pricing, and stock levels.
          </p>
        </div>
        <div className="admin-page-actions" style={{ display: 'flex', gap: '10px' }}>
          <button className="admin-btn admin-btn--primary" onClick={handleOpenAddModal}>
            <span>+ Add New Product</span>
          </button>
        </div>
      </div>

      {/* Control Bar: Search & Filters */}
      <div className="admin-controls-card">
        <div className="admin-search-box">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search by product name, SKU, or collection..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="search-clear-btn" onClick={() => setSearchQuery('')}>✕</button>
          )}
        </div>

        <div className="admin-filters-row">
          <div className="filter-group">
            <label>Category:</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="admin-select"
            >
              <option value="All">All Categories ({allCategoryOptions.length})</option>
              {allCategoryOptions.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Stock Status:</label>
            <select
              value={selectedStockFilter}
              onChange={(e) => setSelectedStockFilter(e.target.value)}
              className="admin-select"
            >
              <option value="All">All Stock Levels</option>
              <option value="In Stock">In Stock (&gt; 5)</option>
              <option value="Low Stock">Low Stock (≤ 5)</option>
              <option value="Out of Stock">Out of Stock (0)</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Sort By:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="admin-select"
            >
              <option value="newest">Newest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="stock-low">Lowest Stock First</option>
              <option value="name">Product Name (A-Z)</option>
            </select>
          </div>

          <div className="filter-counter">
            Showing <strong>{filteredProducts.length}</strong> of <strong>{products.length}</strong> items
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="admin-table-container">
        <div className="admin-table-responsive">
          <table className="admin-table product-table">
            <thead>
              <tr>
                <th style={{ width: '60px' }}>Image</th>
                <th>Product Details & SKU</th>
                <th>Category</th>
                <th>Selling Price</th>
                <th>MRP / Orig</th>
                <th>Discount</th>
                <th>Stock Units</th>
                <th>Availability</th>
                <th>Badges</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="10" className="admin-table-empty">
                    <div className="empty-state">
                      <span className="empty-icon">💎</span>
                      <h4>No jewellery products found</h4>
                      <p>Try modifying your search or filter options, or add a new jewellery piece.</p>
                      <button className="admin-btn admin-btn--primary admin-btn--sm" onClick={handleOpenAddModal}>
                        + Add First Product
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="product-table-thumb-wrap">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="product-table-thumb"
                          onError={(e) => {
                            e.target.src = '/images/products/phulwari-choker-set.jpg';
                          }}
                        />
                      </div>
                    </td>
                    <td>
                      <div className="product-table-desc">
                        <strong className="product-title">{p.name}</strong>
                        <div className="product-sku-row">
                          <span className="product-sku">{p.sku || `VOY-JW-${p.id}`}</span>
                          {p.barcode && <span className="product-barcode">Barcode: {p.barcode}</span>}
                        </div>
                        {Array.isArray(p.variants) && p.variants.length > 0 ? (
                          <div style={{ marginTop: '4px', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '0.68rem', color: '#854d0e', background: '#fef9c3', padding: '1px 6px', borderRadius: '4px', fontWeight: 600 }}>
                              {p.variantType || 'Option'}: {p.variants.map((v) => `${typeof v === 'string' ? v : v.name} (${v.price ? `₹${v.price}, ` : ''}${v.quantity !== undefined ? v.quantity : (v.stock !== undefined ? v.stock : '0')} units)`).join(', ')}
                            </span>
                          </div>
                        ) : (
                          <div style={{ marginTop: '4px' }}>
                            <span style={{ fontSize: '0.66rem', color: '#64748b', fontStyle: 'italic' }}>
                              Single option ({p.stock || 0} in stock)
                            </span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className="category-pill">{p.category || 'Fine Jewellery'}</span>
                    </td>
                    <td>
                      <strong className="price-bold">₹ {p.price.toLocaleString('en-IN')}</strong>
                    </td>
                    <td>
                      <span className="price-orig">₹ {(p.originalPrice || Math.round(p.price * 1.4)).toLocaleString('en-IN')}</span>
                    </td>
                    <td>
                      <span className="discount-tag">{p.discount || '40%'}</span>
                    </td>
                    <td>
                      <span className={`stock-count-badge ${p.stock <= 5 ? (p.stock === 0 ? 'stock-empty' : 'stock-low') : 'stock-good'}`}>
                        {p.stock} units
                      </span>
                    </td>
                    <td>
                      <OrderStatusBadge status={p.stock > 0 ? 'In Stock' : 'Out of Stock'} />
                    </td>
                    <td>
                      <div className="product-badges-stack">
                        {p.isBestSeller && <span className="admin-tag admin-tag--gold">Bestseller</span>}
                        {p.isFeatured && <span className="admin-tag admin-tag--purple">Featured</span>}
                        {p.isNewArrival && <span className="admin-tag admin-tag--cyan">New</span>}
                      </div>
                    </td>
                    <td>
                      <div className="table-actions-row">
                        <button
                          className="admin-action-btn edit-btn"
                          title="Edit Product"
                          onClick={() => handleOpenEditModal(p)}
                        >
                          ✎ Edit
                        </button>
                        <button
                          className="admin-action-btn delete-btn"
                          title="Delete Product"
                          onClick={() => setDeletingProductId(p.id)}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Jewellery Product'}
        subtitle="Specify product attributes, pricing, photos, and Jaipur workshop craftsmanship details"
        maxWidth="760px"
      >
        <form onSubmit={handleFormSubmit} className="admin-product-form">
          <div className="form-grid-2">
            <div className="form-group full-width">
              <label>Product Name *</label>
              <input
                type="text"
                name="name"
                required
                placeholder="e.g. Royal Kundan Meenakari Choker & Jhumka Set"
                value={formData.name}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>Jewellery Category *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="admin-select"
                required
              >
                {allCategoryOptions.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>SKU (Stock Keeping Unit)</label>
              <input
                type="text"
                name="sku"
                placeholder="Auto-generated if empty (e.g. VOY-KUN-001)"
                value={formData.sku}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>Selling Price (₹) *</label>
              <input
                type="number"
                name="price"
                required
                min="0"
                placeholder="e.g. 1799"
                value={formData.price}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>Original MRP (₹)</label>
              <input
                type="number"
                name="originalPrice"
                min="0"
                placeholder="e.g. 2999"
                value={formData.originalPrice}
                onChange={handleInputChange}
                className="admin-input"
              />
              <span className="input-hint">Calculated Discount: <strong>{calculatedDiscount} OFF</strong></span>
            </div>

            <div className="form-group">
              <label>Stock Quantity Available *</label>
              {formData.variants && formData.variants.length > 0 ? (
                <div className="variant-stock-summary-badge">
                  <span className="total-stock-number">{totalVariantStock} Units</span>
                  <span className="total-stock-note">Auto-calculated sum from {formData.variants.length} variant options</span>
                </div>
              ) : (
                <>
                  <input
                    type="number"
                    name="stock"
                    min="0"
                    required
                    value={formData.stock}
                    onChange={handleInputChange}
                    className="admin-input"
                  />
                  <span className="input-hint">Single product total stock (no variants configured).</span>
                </>
              )}
            </div>

            <div className="form-group">
              <label>Barcode / EAN</label>
              <input
                type="text"
                name="barcode"
                placeholder="e.g. 890412891024"
                value={formData.barcode}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>
          </div>

          {/* Image Upload & Preview */}
          <div className="form-section-divider">
            <span>Visual Assets & Gallery</span>
          </div>

          <div className="image-upload-flex">
            <div className="image-preview-box">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Product Preview"
                  className="image-preview-thumb"
                  onError={(e) => {
                    e.target.src = '/images/products/phulwari-choker-set.jpg';
                  }}
                />
              ) : (
                <div className="image-placeholder">No Image</div>
              )}
            </div>

            <div className="image-inputs-col">
              <div className="form-group">
                <label>Primary Image URL or Preset Path</label>
                <input
                  type="text"
                  name="image"
                  placeholder="/images/products/sample.jpg or https://..."
                  value={formData.image}
                  onChange={(e) => {
                    handleInputChange(e);
                    setImagePreview(e.target.value);
                  }}
                  className="admin-input"
                />
              </div>

              <div className="form-group">
                <label>Upload From Computer</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="admin-file-input"
                />
              </div>

              <div className="form-group">
                <label>Secondary / Hover Image URL</label>
                <input
                  type="text"
                  name="secondaryImage"
                  placeholder="Secondary angle image..."
                  value={formData.secondaryImage}
                  onChange={handleInputChange}
                  className="admin-input"
                />
              </div>
            </div>
          </div>

          {/* Jewellery Specifications */}
          <div className="form-section-divider">
            <span>Jewellery Craftsmanship & Specifications</span>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label>Base Material & Plating</label>
              <input
                type="text"
                name="material"
                placeholder="e.g. Brass with 22k Micron Gold Plating"
                value={formData.material}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>Approx Weight</label>
              <input
                type="text"
                name="weight"
                placeholder="e.g. 42 grams"
                value={formData.weight}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>Closure Type</label>
              <input
                type="text"
                name="closure"
                placeholder="e.g. Adjustable Dori / Lobster Clasp"
                value={formData.closure}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>Gemstone & Embellishment</label>
              <input
                type="text"
                name="gemstone"
                placeholder="e.g. Handcrafted Kundan, Semi-Precious Emerald"
                value={formData.gemstone}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group full-width">
              <label>Product Description</label>
              <textarea
                name="description"
                rows="3"
                placeholder="Detailed story of the handcrafted piece..."
                value={formData.description}
                onChange={handleInputChange}
                className="admin-textarea"
              />
            </div>
          </div>

          {/* Product Variants Section (Finish, Size, Color, Plating) */}
          <div className="form-section-divider">
            <span>Product Variants (Finish, Size, Color, Plating)</span>
          </div>

          <div className="variant-management-box">
            <div className="variant-header-row">
              <div className="form-group" style={{ flex: '1 1 260px' }}>
                <label>Variant Type / Classification</label>
                <select
                  value={['Finish', 'Size', 'Color', 'Plating', 'Style'].includes(formData.variantType) ? formData.variantType : 'Custom'}
                  onChange={(e) => {
                    if (e.target.value !== 'Custom') {
                      setFormData((prev) => ({ ...prev, variantType: e.target.value }));
                    } else {
                      setFormData((prev) => ({ ...prev, variantType: 'Custom Option' }));
                    }
                  }}
                  className="admin-select"
                >
                  <option value="Finish">Finish (e.g. Gold, Antique, Silver)</option>
                  <option value="Size">Size (e.g. 2.4, 2.6, 2.8, Free Size)</option>
                  <option value="Color">Color (e.g. Ruby Red, Emerald Green)</option>
                  <option value="Plating">Plating (e.g. 22k Gold, Rose Gold, Rhodium)</option>
                  <option value="Style">Style (e.g. Choker, Long Haar, Stud)</option>
                  <option value="Custom">Custom Label...</option>
                </select>
                {(!['Finish', 'Size', 'Color', 'Plating', 'Style'].includes(formData.variantType)) && (
                  <input
                    type="text"
                    name="variantType"
                    placeholder="Enter custom type (e.g. Ring Size, Metal Tone)"
                    value={formData.variantType}
                    onChange={handleInputChange}
                    className="admin-input"
                    style={{ marginTop: '6px' }}
                  />
                )}
              </div>

              {/* Quick Preset Buttons for Instant Variant Addition */}
              <div className="variant-presets-col">
                <span className="input-hint">Quick add popular options:</span>
                <div className="variant-preset-chips">
                  {(formData.variantType === 'Size'
                    ? ['2.4', '2.6', '2.8', 'Free Size', 'Adjustable']
                    : formData.variantType === 'Color'
                    ? ['Ruby Red', 'Emerald Green', 'Sapphire Blue', 'Pearl White', 'Rose Pink']
                    : formData.variantType === 'Plating'
                    ? ['22k Micron Gold', 'Antique Matte', 'Rose Gold', 'Silver Oxidised']
                    : ['Standard Polish', 'Antique Gold', 'Rose Gold', 'Silver Patina', 'Yellow Gold']
                  ).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className="variant-preset-chip"
                      onClick={() => {
                        const exists = (formData.variants || []).some(
                          (v) => v.name && v.name.toLowerCase() === preset.toLowerCase()
                        );
                        if (!exists) {
                          handleAddVariant(preset);
                        }
                      }}
                    >
                      + {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* List of Variant Items */}
            <div className="variant-items-list">
              {formData.variants && formData.variants.length > 0 ? (
                formData.variants.map((variant, idx) => (
                  <div key={variant.id || idx} className="variant-item-row">
                    <span className="variant-item-index">#{idx + 1}</span>
                    <div className="variant-name-col">
                      <label className="variant-mini-label">Option Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Antique Gold, 2.6 Size, Emerald"
                        value={variant.name}
                        onChange={(e) => handleVariantChange(idx, 'name', e.target.value)}
                        className="admin-input variant-name-input"
                        required
                      />
                    </div>
                    <div className="variant-price-col">
                      <label className="variant-mini-label">Price (₹)</label>
                      <input
                        type="number"
                        min="0"
                        placeholder={formData.price ? `₹${formData.price}` : 'Price'}
                        value={variant.price !== undefined ? variant.price : ''}
                        onChange={(e) => handleVariantChange(idx, 'price', e.target.value)}
                        className="admin-input variant-price-input"
                      />
                    </div>
                    <div className="variant-qty-col">
                      <label className="variant-mini-label">Stock Units</label>
                      <input
                        type="number"
                        min="0"
                        placeholder="Qty"
                        value={variant.quantity !== undefined ? variant.quantity : 10}
                        onChange={(e) => handleVariantChange(idx, 'quantity', e.target.value)}
                        className="admin-input variant-qty-input"
                        required
                      />
                    </div>
                    <div className="variant-status-col">
                      <label className="variant-mini-label">Availability</label>
                      <span className={Number(variant.quantity) > 0 ? 'stock-pill in-stock' : 'stock-pill out-of-stock'}>
                        {Number(variant.quantity) > 0 ? `✓ In Stock (${variant.quantity})` : '✕ Sold Out (0)'}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="variant-delete-btn"
                      onClick={() => handleRemoveVariant(idx)}
                      title="Remove Variant"
                    >
                      🗑️
                    </button>
                  </div>
                ))
              ) : (
                <div className="variant-empty-state">
                  <p>No variants configured for this product. Website will display single total quantity (<strong>{formData.stock || 0} units</strong>).</p>
                  <button
                    type="button"
                    className="admin-btn admin-btn--secondary add-variant-btn"
                    onClick={() => handleAddVariant('Standard Polish', formData.stock || 15)}
                  >
                    <span>+ Enable & Add First Variant</span>
                  </button>
                </div>
              )}

              {formData.variants && formData.variants.length > 0 && (
                <div className="variant-add-action-row">
                  <button
                    type="button"
                    className="admin-btn admin-btn--secondary add-variant-btn"
                    onClick={() => handleAddVariant('', 10)}
                  >
                    <span>+ Add Another Variant Option</span>
                  </button>
                  <span className="input-hint">
                    Total inventory across variants: <strong>{totalVariantStock} units</strong>
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Merchandising Badges */}
          <div className="form-section-divider">
            <span>Merchandising & Badges</span>
          </div>

          <div className="checkbox-flags-row">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="isBestSeller"
                checked={formData.isBestSeller}
                onChange={handleInputChange}
              />
              <span>Mark as Best Seller</span>
            </label>

            <label className="checkbox-label">
              <input
                type="checkbox"
                name="isFeatured"
                checked={formData.isFeatured}
                onChange={handleInputChange}
              />
              <span>Feature on Homepage</span>
            </label>

            <label className="checkbox-label">
              <input
                type="checkbox"
                name="isNewArrival"
                checked={formData.isNewArrival}
                onChange={handleInputChange}
              />
              <span>New Arrival Tag</span>
            </label>
          </div>

          {/* Form Actions */}
          <div className="modal-actions-footer">
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="admin-btn admin-btn--primary" disabled={isUploading}>
              {isUploading
                ? 'Uploading to Firebase Storage...'
                : editingProduct
                ? 'Save Product Changes'
                : 'Create & Publish Product'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingProductId}
        onClose={() => setDeletingProductId(null)}
        onConfirm={() => {
          if (deletingProductId) {
            deleteProduct(deletingProductId);
            setDeletingProductId(null);
          }
        }}
        title="Delete Jewellery Product?"
        message="Are you sure you want to permanently delete this product from the inventory? It will also be removed from the customer website."
        confirmText="Yes, Delete Product"
        danger={true}
      />
    </div>
  );
};

export default ProductManagement;
