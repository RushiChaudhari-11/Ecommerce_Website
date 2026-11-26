import React, { useState } from 'react';
import { useAdmin } from '../AdminContext';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import OrderStatusBadge from '../components/OrderStatusBadge';
import { uploadImageToStorage } from '../../services/storageService';
import './CategoryManagement.css';

export const CategoryManagement = () => {
  const { categories, products, addCategory, updateCategory, deleteCategory, toggleCategoryStatus } = useAdmin();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deletingCatId, setDeletingCatId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  // Dynamic Parent Collections State (with localStorage persistence)
  const DEFAULT_PARENT_COLLECTIONS = [
    'All Jewellery',
    'Women Heritage',
    "Men's Edit",
    'Precious Lab Diamonds',
    'Bridal Trousseau',
  ];

  const [parentCollections, setParentCollections] = useState(() => {
    try {
      const saved = localStorage.getItem('voylla_parent_collections');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return DEFAULT_PARENT_COLLECTIONS;
  });

  const [newParentName, setNewParentName] = useState('');
  const [showManageParent, setShowManageParent] = useState(false);

  const handleAddParentCollection = (name) => {
    const trimmed = (name || newParentName).trim();
    if (!trimmed) return;
    if (parentCollections.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      alert('This Parent Collection already exists.');
      return;
    }
    const updated = [...parentCollections, trimmed];
    setParentCollections(updated);
    try {
      localStorage.setItem('voylla_parent_collections', JSON.stringify(updated));
    } catch (e) {}
    setFormData((prev) => ({ ...prev, parentCategory: trimmed }));
    setNewParentName('');
  };

  const handleDeleteParentCollection = (collectionToDelete, e) => {
    if (e) e.stopPropagation();
    if (parentCollections.length <= 1) {
      alert('You must keep at least one parent collection.');
      return;
    }
    if (!window.confirm(`Delete "${collectionToDelete}" from Parent Collections?`)) {
      return;
    }
    const updated = parentCollections.filter((c) => c !== collectionToDelete);
    setParentCollections(updated);
    try {
      localStorage.setItem('voylla_parent_collections', JSON.stringify(updated));
    } catch (e) {}
    if (formData.parentCategory === collectionToDelete) {
      setFormData((prev) => ({ ...prev, parentCategory: updated[0] }));
    }
  };

  const initialForm = {
    name: '',
    slug: '',
    description: '',
    parentCategory: parentCollections[0] || 'All Jewellery',
    displayOrder: categories.length + 1,
    image: '',
    isActive: true,
  };

  const [formData, setFormData] = useState(initialForm);
  const [imagePreview, setImagePreview] = useState('');

  const handleOpenAdd = () => {
    setEditingCategory(null);
    setFormData({ ...initialForm, displayOrder: categories.length + 1 });
    setImagePreview('/images/categories/jewellery-sets.png');
    setSelectedFile(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name || '',
      slug: cat.slug || '',
      description: cat.description || '',
      parentCategory: cat.parentCategory || 'All Jewellery',
      displayOrder: cat.displayOrder || 1,
      image: cat.image || '',
      isActive: cat.isActive !== undefined ? cat.isActive : true,
    });
    setImagePreview(cat.image || '');
    setSelectedFile(null);
    setIsModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => {
      const next = { ...prev, [name]: type === 'checkbox' ? checked : value };
      if (name === 'name' && !editingCategory) {
        next.slug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      }
      return next;
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    let finalImageUrl = formData.image || imagePreview || '/images/categories/jewellery-sets.png';

    if (selectedFile) {
      try {
        setIsUploading(true);
        const downloadUrl = await uploadImageToStorage(selectedFile, 'categories');
        if (downloadUrl) finalImageUrl = downloadUrl;
      } catch (err) {
        console.warn('Firebase Storage upload error:', err);
      } finally {
        setIsUploading(false);
      }
    }

    const payload = {
      ...formData,
      image: finalImageUrl,
      displayOrder: Number(formData.displayOrder) || 1,
    };

    if (editingCategory) {
      updateCategory(editingCategory.id, payload);
    } else {
      addCategory(payload);
    }
    setIsModalOpen(false);
    setSelectedFile(null);
  };

  return (
    <div className="admin-page category-mgmt-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Category Architecture</h1>
          <p className="admin-page-subtitle">
            Curate store taxonomies, display hierarchies, navigation collections, and hero category tiles.
          </p>
        </div>
        <div className="admin-page-actions">
          <button className="admin-btn admin-btn--primary" onClick={handleOpenAdd}>
            <span>+ Add New Category</span>
          </button>
        </div>
      </div>

      {/* Categories Grid Table */}
      <div className="admin-table-container">
        <div className="admin-table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: '60px' }}>Thumbnail</th>
                <th>Category Name</th>
                <th>Slug / Route</th>
                <th>Parent Collection</th>
                <th>Display Order</th>
                <th>Assigned Items</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => {
                const assignedCount = products.filter(
                  (p) => p.category && p.category.toLowerCase().includes(cat.name.toLowerCase().substring(0, 5))
                ).length;

                return (
                  <tr key={cat.id}>
                    <td>
                      <div className="cat-table-thumb-wrap">
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="cat-table-thumb"
                          onError={(e) => {
                            e.target.src = '/images/categories/jewellery-sets.png';
                          }}
                        />
                      </div>
                    </td>
                    <td>
                      <div className="cat-info">
                        <strong className="cat-title">{cat.name}</strong>
                        <p className="cat-desc-muted">{cat.description}</p>
                      </div>
                    </td>
                    <td>
                      <code className="slug-code">/collections/{cat.slug || cat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}</code>
                    </td>
                    <td>
                      <span className="parent-cat-badge">{cat.parentCategory || 'All Jewellery'}</span>
                    </td>
                    <td>
                      <span className="order-pill">#{cat.displayOrder || 1}</span>
                    </td>
                    <td>
                      <strong className="assigned-count">{assignedCount} Products</strong>
                    </td>
                    <td>
                      <button
                        className="status-toggle-btn"
                        onClick={() => toggleCategoryStatus(cat.id)}
                        title="Click to toggle active state"
                      >
                        <OrderStatusBadge status={cat.isActive ? 'Active' : 'Disabled'} />
                      </button>
                    </td>
                    <td>
                      <div className="table-actions-row">
                        <button
                          className="admin-action-btn edit-btn"
                          onClick={() => handleOpenEdit(cat)}
                        >
                          ✎ Edit
                        </button>
                        <button
                          className="admin-action-btn delete-btn"
                          onClick={() => setDeletingCatId(cat.id)}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? `Edit Category: ${editingCategory.name}` : 'Create New Category'}
        subtitle="Define category names, display order, and featured visual tile"
        maxWidth="620px"
      >
        <form onSubmit={handleFormSubmit} className="admin-product-form">
          <div className="form-grid-2">
            <div className="form-group full-width">
              <label>Category Name *</label>
              <input
                type="text"
                name="name"
                required
                placeholder="e.g. Bridal Chokers & Necklaces"
                value={formData.name}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>URL Slug</label>
              <input
                type="text"
                name="slug"
                placeholder="e.g. bridal-chokers"
                value={formData.slug}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label>Parent Collection</label>
                <button
                  type="button"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#c87b62',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: 0,
                  }}
                  onClick={() => setShowManageParent(!showManageParent)}
                >
                  {showManageParent ? '▲ Hide Manager' : '⚙ Manage / Add & Delete'}
                </button>
              </div>

              <select
                name="parentCategory"
                value={formData.parentCategory}
                onChange={handleInputChange}
                className="admin-select"
              >
                {parentCollections.map((col) => (
                  <option key={col} value={col}>{col}</option>
                ))}
              </select>

              {/* Dynamic Add & Delete Parent Collections Panel */}
              {showManageParent && (
                <div style={{
                  background: '#fdfbf7',
                  border: '1px solid #fed7aa',
                  borderRadius: '6px',
                  padding: '10px 12px',
                  marginTop: '8px',
                }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#9a3412', display: 'block', marginBottom: '6px' }}>
                    + Add New Parent Collection:
                  </span>
                  <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
                    <input
                      type="text"
                      placeholder="e.g. Royal Silver Edit"
                      value={newParentName}
                      onChange={(e) => setNewParentName(e.target.value)}
                      className="admin-input"
                      style={{ fontSize: '0.8rem', padding: '5px 8px' }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddParentCollection(newParentName);
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="admin-btn admin-btn--primary"
                      style={{ padding: '5px 12px', fontSize: '0.78rem', whiteSpace: 'nowrap' }}
                      onClick={() => handleAddParentCollection(newParentName)}
                    >
                      + Add
                    </button>
                  </div>

                  <span style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '6px' }}>
                    Active Collections (Click 🗑️ to delete):
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {parentCollections.map((col) => (
                      <span
                        key={col}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          background: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderRadius: '4px',
                          padding: '3px 8px',
                          fontSize: '0.74rem',
                          color: '#334155',
                          fontWeight: 500,
                        }}
                      >
                        {col}
                        <button
                          type="button"
                          onClick={(e) => handleDeleteParentCollection(col, e)}
                          title={`Delete collection "${col}"`}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#ef4444',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            padding: '0 2px',
                            fontWeight: 'bold',
                            lineHeight: 1,
                          }}
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Display Order Sequence</label>
              <input
                type="number"
                name="displayOrder"
                min="1"
                value={formData.displayOrder}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>Image URL / Asset Path</label>
              <input
                type="text"
                name="image"
                placeholder="/images/categories/sample.png or https://..."
                value={formData.image}
                onChange={(e) => {
                  handleInputChange(e);
                  setImagePreview(e.target.value);
                }}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>Upload New Image (Storage)</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="admin-file-input"
              />
            </div>

            <div className="form-group full-width">
              <label>Description</label>
              <textarea
                name="description"
                rows="2"
                placeholder="Editorial description displayed on collection banner..."
                value={formData.description}
                onChange={handleInputChange}
                className="admin-textarea"
              />
            </div>
          </div>

          <div className="checkbox-flags-row">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleInputChange}
              />
              <span>Category Active & Visible to Store Visitors</span>
            </label>
          </div>

          <div className="modal-actions-footer">
            <button
              type="button"
              className="admin-btn admin-btn--secondary"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="admin-btn admin-btn--primary" disabled={isUploading}>
              {isUploading ? 'Uploading to Storage...' : editingCategory ? 'Update Category' : 'Create Category'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <ConfirmDialog
        isOpen={!!deletingCatId}
        onClose={() => setDeletingCatId(null)}
        onConfirm={() => {
          if (deletingCatId) {
            deleteCategory(deletingCatId);
            setDeletingCatId(null);
          }
        }}
        title="Delete Category?"
        message="Are you sure you want to delete this category? Products in this category will remain in the general catalog."
        confirmText="Yes, Delete Category"
        danger={true}
      />
    </div>
  );
};

export default CategoryManagement;
