import React, { useState } from 'react';
import { useAdmin } from '../AdminContext';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import OrderStatusBadge from '../components/OrderStatusBadge';
import { uploadImageToStorage } from '../../services/storageService';
import './BannerManagement.css';

export const BannerManagement = () => {
  const { banners, addBanner, updateBanner, deleteBanner } = useAdmin();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [deletingBannerId, setDeletingBannerId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const initialForm = {
    title: '',
    subtitle: '',
    collection: '',
    cta: 'Shop Now',
    link: '#women',
    image: '',
    alt: '',
    displayOrder: banners.length + 1,
    isActive: true,
  };

  const [formData, setFormData] = useState(initialForm);
  const [imagePreview, setImagePreview] = useState('');

  const handleOpenAdd = () => {
    setEditingBanner(null);
    setFormData({ ...initialForm, displayOrder: banners.length + 1 });
    setImagePreview('/images/banners/banner-dastaan-adaa.jpg');
    setSelectedFile(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (b) => {
    setEditingBanner(b);
    setFormData({
      title: b.title || '',
      subtitle: b.subtitle || '',
      collection: b.collection || '',
      cta: b.cta || 'Shop Now',
      link: b.link || '#women',
      image: b.image || '',
      alt: b.alt || '',
      displayOrder: b.displayOrder || 1,
      isActive: b.isActive !== undefined ? b.isActive : true,
    });
    setImagePreview(b.image || '');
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
    if (!formData.title.trim()) return;

    let finalImageUrl = formData.image || imagePreview || '/images/banners/banner-dastaan-adaa.jpg';

    if (selectedFile) {
      try {
        setIsUploading(true);
        const downloadUrl = await uploadImageToStorage(selectedFile, 'banners');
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

    if (editingBanner) {
      updateBanner(editingBanner.id, payload);
    } else {
      addBanner(payload);
    }
    setIsModalOpen(false);
    setSelectedFile(null);
  };

  return (
    <div className="admin-page banner-mgmt-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Homepage Slides & Promotional Banners</h1>
          <p className="admin-page-subtitle">
            Curate hero slides, editorial campaigns, CTA buttons, and high-impact visual banners seen by all website visitors.
          </p>
        </div>
        <div className="admin-page-actions">
          <button className="admin-btn admin-btn--primary" onClick={handleOpenAdd}>
            <span>+ Add Hero Slide</span>
          </button>
        </div>
      </div>

      {/* Banner Cards Grid */}
      <div className="banners-cards-grid">
        {banners.map((b) => (
          <div key={b.id} className="banner-admin-card">
            <div className="banner-img-preview-box">
              <img
                src={b.image}
                alt={b.title}
                onError={(e) => {
                  e.target.src = '/images/banners/banner-dastaan-adaa.jpg';
                }}
              />
              <span className="banner-order-tag">Slide #{b.displayOrder}</span>
              <div className="banner-status-overlay">
                <OrderStatusBadge status={b.isActive ? 'Active' : 'Disabled'} />
              </div>
            </div>

            <div className="banner-card-body">
              <span className="banner-sub-tag">{b.collection || b.subtitle}</span>
              <h3 className="banner-card-title">{b.title}</h3>
              <p className="banner-card-desc">{b.subtitle}</p>

              <div className="banner-card-footer">
                <div className="banner-cta-pill">
                  <span>CTA:</span> <strong>{b.cta} → {b.link}</strong>
                </div>
                <div className="banner-actions-row">
                  <button
                    className="admin-btn admin-btn--secondary admin-btn--sm"
                    onClick={() => handleOpenEdit(b)}
                  >
                    ✎ Edit
                  </button>
                  <button
                    className="admin-btn admin-btn--ghost admin-btn--sm"
                    style={{ color: '#fb7185' }}
                    onClick={() => setDeletingBannerId(b.id)}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingBanner ? `Edit Banner: ${editingBanner.title}` : 'Add Homepage Hero Banner'}
        subtitle="Configure editorial headline, luxury imagery, and call-to-action link"
        maxWidth="680px"
      >
        <form onSubmit={handleFormSubmit} className="admin-product-form">
          <div className="form-grid-2">
            <div className="form-group full-width">
              <label>Banner Heading *</label>
              <input
                type="text"
                name="title"
                required
                placeholder="e.g. Dastaan Adaa Edit"
                value={formData.title}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>Subtitle / Sub-headline</label>
              <input
                type="text"
                name="subtitle"
                placeholder="e.g. From their hands, to your story"
                value={formData.subtitle}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>Collection Badge Tag</label>
              <input
                type="text"
                name="collection"
                placeholder="e.g. New Launch or Festive Royal"
                value={formData.collection}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>CTA Button Text</label>
              <input
                type="text"
                name="cta"
                placeholder="e.g. Shop Now or Explore Edit"
                value={formData.cta}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group">
              <label>Destination Route / Link</label>
              <select
                name="link"
                value={formData.link}
                onChange={handleInputChange}
                className="admin-select"
              >
                <option value="#women">Women's Collection (/collections/women)</option>
                <option value="#men">Men's Edit (/collections/the-mens-edit)</option>
                <option value="#bestsellers">Best Sellers (/collections/bestsellers)</option>
                <option value="#precious">Voylla Precious (/pages/voylla-precious)</option>
                <option value="#jewellery-sets">Jewellery Sets (/collections/jewellery-sets)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Sequence Order</label>
              <input
                type="number"
                name="displayOrder"
                min="1"
                value={formData.displayOrder}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div className="form-group full-width">
              <label>Banner Image Asset Path / URL</label>
              <input
                type="text"
                name="image"
                placeholder="/images/banners/banner-dastaan-adaa.jpg"
                value={formData.image}
                onChange={(e) => {
                  handleInputChange(e);
                  setImagePreview(e.target.value);
                }}
                className="admin-input"
              />
            </div>

            <div className="form-group full-width">
              <label>Upload Banner Image (Firebase Storage)</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="admin-file-input"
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
              <span>Banner Active & Live on Customer Homepage</span>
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
              {isUploading ? 'Uploading to Storage...' : editingBanner ? 'Save Banner' : 'Publish Banner'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingBannerId}
        onClose={() => setDeletingBannerId(null)}
        onConfirm={() => {
          if (deletingBannerId) {
            deleteBanner(deletingBannerId);
            setDeletingBannerId(null);
          }
        }}
        title="Remove Banner Slide?"
        message="Are you sure you want to remove this hero slide? It will immediately stop appearing on the customer homepage."
        confirmText="Yes, Remove Banner"
        danger={true}
      />
    </div>
  );
};

export default BannerManagement;
