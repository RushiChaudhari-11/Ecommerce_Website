import React, { useState } from 'react';
import { useAdmin } from '../AdminContext';
import './WebsiteSettings.css';

export const WebsiteSettings = () => {
  const { settings, updateSettings } = useAdmin();

  const [formData, setFormData] = useState({
    storeName: settings.storeName || 'Voylla Fine Jewellery',
    storeTagline: settings.storeTagline || 'From Jaipur with Royal Heritage',
    logoUrl: settings.logoUrl || '/images/logo.png',
    contactEmail: settings.contactEmail || 'care@voylla.com',
    contactPhone: settings.contactPhone || '+91 76761 11222',
    storeAddress: settings.storeAddress || 'B-14, Epip, Sitapura Industrial Area, Jaipur, Rajasthan 302022',
    freeShippingThreshold: settings.freeShippingThreshold || 999,
    shippingFee: settings.shippingFee || 99,
    gstRate: settings.gstRate || 3,
    returnDays: settings.returnDays || 7,
    instagram: settings.instagram || 'https://instagram.com/voylla',
    facebook: settings.facebook || 'https://facebook.com/voylla',
    pinterest: settings.pinterest || 'https://pinterest.com/voylla',
    youtube: settings.youtube || 'https://youtube.com/voylla',
    returnPolicy: settings.returnPolicy || '',
    privacyPolicy: settings.privacyPolicy || '',
    termsConditions: settings.termsConditions || '',
  });

  const [activeTab, setActiveTab] = useState('general'); // general, commerce, social, policies

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings({
      ...formData,
      freeShippingThreshold: Number(formData.freeShippingThreshold),
      shippingFee: Number(formData.shippingFee),
      gstRate: Number(formData.gstRate),
      returnDays: Number(formData.returnDays),
    });
  };

  return (
    <div className="admin-page settings-mgmt-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Website Configuration & Brand Settings</h1>
          <p className="admin-page-subtitle">
            Store identity, shipping thresholds, GST tax rules, contact touchpoints, and legal policies.
          </p>
        </div>
        <div className="admin-page-actions">
          <button className="admin-btn admin-btn--primary" onClick={handleSave}>
            <span>✓ Save All Settings</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-page-tabs-bar">
        <button
          className={`tab-btn ${activeTab === 'general' ? 'active' : ''}`}
          onClick={() => setActiveTab('general')}
        >
          🏬 General Store Info
        </button>
        <button
          className={`tab-btn ${activeTab === 'commerce' ? 'active' : ''}`}
          onClick={() => setActiveTab('commerce')}
        >
          💰 Shipping & Tax Rules
        </button>
        <button
          className={`tab-btn ${activeTab === 'social' ? 'active' : ''}`}
          onClick={() => setActiveTab('social')}
        >
          🌐 Social Media Links
        </button>
        <button
          className={`tab-btn ${activeTab === 'policies' ? 'active' : ''}`}
          onClick={() => setActiveTab('policies')}
        >
          📜 Legal & Return Policies
        </button>
      </div>

      <form onSubmit={handleSave} className="settings-form-wrapper">
        {activeTab === 'general' && (
          <div className="settings-section-card">
            <h3 className="settings-section-title">Store Identity & Contact Coordinates</h3>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Store Brand Name *</label>
                <input
                  type="text"
                  name="storeName"
                  value={formData.storeName}
                  onChange={handleInputChange}
                  className="admin-input"
                  required
                />
              </div>

              <div className="form-group">
                <label>Brand Tagline</label>
                <input
                  type="text"
                  name="storeTagline"
                  value={formData.storeTagline}
                  onChange={handleInputChange}
                  className="admin-input"
                />
              </div>

              <div className="form-group">
                <label>Customer Support Email *</label>
                <input
                  type="email"
                  name="contactEmail"
                  value={formData.contactEmail}
                  onChange={handleInputChange}
                  className="admin-input"
                  required
                />
              </div>

              <div className="form-group">
                <label>Contact Phone / Toll Free *</label>
                <input
                  type="text"
                  name="contactPhone"
                  value={formData.contactPhone}
                  onChange={handleInputChange}
                  className="admin-input"
                  required
                />
              </div>

              <div className="form-group full-width">
                <label>Headquarters & Workshop Address</label>
                <textarea
                  name="storeAddress"
                  rows="2"
                  value={formData.storeAddress}
                  onChange={handleInputChange}
                  className="admin-textarea"
                />
              </div>

              <div className="form-group full-width">
                <label>Brand Logo URL / Path</label>
                <input
                  type="text"
                  name="logoUrl"
                  value={formData.logoUrl}
                  onChange={handleInputChange}
                  className="admin-input"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'commerce' && (
          <div className="settings-section-card">
            <h3 className="settings-section-title">Shipping, Packaging & Tax Parameters</h3>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Free Shipping Cart Threshold (₹)</label>
                <input
                  type="number"
                  name="freeShippingThreshold"
                  min="0"
                  value={formData.freeShippingThreshold}
                  onChange={handleInputChange}
                  className="admin-input"
                />
                <span className="input-hint">Orders at or above this cart value receive complimentary delivery</span>
              </div>

              <div className="form-group">
                <label>Standard Delivery & Packaging Charge (₹)</label>
                <input
                  type="number"
                  name="shippingFee"
                  min="0"
                  value={formData.shippingFee}
                  onChange={handleInputChange}
                  className="admin-input"
                />
                <span className="input-hint">Applied to orders below the free shipping threshold</span>
              </div>

              <div className="form-group">
                <label>GST Tax Rate (%)</label>
                <input
                  type="number"
                  name="gstRate"
                  min="0"
                  max="28"
                  value={formData.gstRate}
                  onChange={handleInputChange}
                  className="admin-input"
                />
                <span className="input-hint">Standard GST on jewellery in India is 3% (1.5% CGST + 1.5% SGST)</span>
              </div>

              <div className="form-group">
                <label>Hassle-Free Return Window (Days)</label>
                <input
                  type="number"
                  name="returnDays"
                  min="1"
                  max="30"
                  value={formData.returnDays}
                  onChange={handleInputChange}
                  className="admin-input"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'social' && (
          <div className="settings-section-card">
            <h3 className="settings-section-title">Official Social Media Presence</h3>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Instagram Handle / URL</label>
                <input
                  type="url"
                  name="instagram"
                  value={formData.instagram}
                  onChange={handleInputChange}
                  className="admin-input"
                />
              </div>

              <div className="form-group">
                <label>Facebook Page URL</label>
                <input
                  type="url"
                  name="facebook"
                  value={formData.facebook}
                  onChange={handleInputChange}
                  className="admin-input"
                />
              </div>

              <div className="form-group">
                <label>Pinterest Board URL</label>
                <input
                  type="url"
                  name="pinterest"
                  value={formData.pinterest}
                  onChange={handleInputChange}
                  className="admin-input"
                />
              </div>

              <div className="form-group">
                <label>YouTube Channel URL</label>
                <input
                  type="url"
                  name="youtube"
                  value={formData.youtube}
                  onChange={handleInputChange}
                  className="admin-input"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'policies' && (
          <div className="settings-section-card">
            <h3 className="settings-section-title">Legal Terms & Customer Guarantees</h3>
            <div className="form-grid-2">
              <div className="form-group full-width">
                <label>Return & Refund Policy Statement</label>
                <textarea
                  name="returnPolicy"
                  rows="3"
                  value={formData.returnPolicy}
                  onChange={handleInputChange}
                  className="admin-textarea"
                />
              </div>

              <div className="form-group full-width">
                <label>Customer Privacy Policy</label>
                <textarea
                  name="privacyPolicy"
                  rows="3"
                  value={formData.privacyPolicy}
                  onChange={handleInputChange}
                  className="admin-textarea"
                />
              </div>

              <div className="form-group full-width">
                <label>Terms of Service & Conditions</label>
                <textarea
                  name="termsConditions"
                  rows="3"
                  value={formData.termsConditions}
                  onChange={handleInputChange}
                  className="admin-textarea"
                />
              </div>
            </div>
          </div>
        )}

        <div className="settings-bottom-bar">
          <button type="submit" className="admin-btn admin-btn--primary">
            Save Website Settings
          </button>
        </div>
      </form>
    </div>
  );
};

export default WebsiteSettings;
