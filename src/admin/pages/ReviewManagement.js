import React, { useState } from 'react';
import { useAdmin } from '../AdminContext';
import OrderStatusBadge from '../components/OrderStatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import './ReviewManagement.css';

export const ReviewManagement = () => {
  const { reviews, updateReviewStatus, deleteReview, toggleFeaturedReview } = useAdmin();

  const [filterStatus, setFilterStatus] = useState('All');
  const [deletingRevId, setDeletingRevId] = useState(null);

  const filteredReviews = reviews.filter((r) => {
    if (filterStatus === 'All') return true;
    return r.status === filterStatus;
  });

  const avgRating = (
    reviews.reduce((acc, r) => acc + (r.rating || 5), 0) / (reviews.length || 1)
  ).toFixed(1);

  return (
    <div className="admin-page review-mgmt-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Customer Feedback & Reviews Moderation</h1>
          <p className="admin-page-subtitle">
            Verify verified buyer testimonials, star ratings, customer-uploaded photo attachments, and featured spotlight reviews.
          </p>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="reviews-summary-row">
        <div className="review-stat-card">
          <span className="stat-label">Average Customer Rating</span>
          <div className="rating-big-row">
            <strong className="rating-num">{avgRating}</strong>
            <span className="rating-stars">★★★★★</span>
          </div>
          <span className="stat-sub">Based on {reviews.length} customer submissions</span>
        </div>

        <div className="review-stat-card">
          <span className="stat-label">Approved Reviews</span>
          <strong className="stat-val" style={{ color: '#10b981' }}>
            {reviews.filter((r) => r.status === 'Approved').length}
          </strong>
          <span className="stat-sub">Live on customer store</span>
        </div>

        <div className="review-stat-card">
          <span className="stat-label">Pending Moderation</span>
          <strong className="stat-val" style={{ color: '#f59e0b' }}>
            {reviews.filter((r) => r.status === 'Pending').length}
          </strong>
          <span className="stat-sub">Requires staff verification</span>
        </div>

        <div className="review-stat-card">
          <span className="stat-label">Featured Spotlight Testimonials</span>
          <strong className="stat-val" style={{ color: '#d4af37' }}>
            {reviews.filter((r) => r.isFeatured).length}
          </strong>
          <span className="stat-sub">Displayed on Homepage carousel</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="admin-controls-card">
        <div className="admin-filters-row">
          <div className="filter-group">
            <label>Filter by Status:</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="admin-select"
            >
              <option value="All">All Reviews ({reviews.length})</option>
              <option value="Approved">Approved</option>
              <option value="Pending">Pending</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reviews Cards List */}
      <div className="reviews-cards-list">
        {filteredReviews.map((rev) => (
          <div key={rev.id} className="review-admin-card">
            <div className="review-card-top">
              <div className="review-product-meta">
                <img
                  src={rev.productImage || '/images/products/phulwari-choker-set.jpg'}
                  alt={rev.productName}
                  className="review-product-thumb"
                  onError={(e) => {
                    e.target.src = '/images/products/phulwari-choker-set.jpg';
                  }}
                />
                <div>
                  <h4 className="review-product-title">{rev.productName}</h4>
                  <div className="review-customer-line">
                    <strong>{rev.customerName}</strong>
                    {rev.customerLocation && <span className="text-muted">({rev.customerLocation})</span>}
                    <span className="text-muted">• {rev.date}</span>
                  </div>
                </div>
              </div>

              <div className="review-badges-col">
                <OrderStatusBadge status={rev.status} />
                {rev.isFeatured && <span className="featured-pill">★ Featured Testimonial</span>}
              </div>
            </div>

            <div className="review-content-body">
              <div className="review-stars-row">
                <span className="stars-gold">{'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}</span>
                <strong className="review-headline">{rev.title}</strong>
              </div>
              <p className="review-comment-text">"{rev.comment}"</p>
            </div>

            <div className="review-card-actions">
              <div className="review-actions-left">
                {rev.status !== 'Approved' && (
                  <button
                    className="admin-btn admin-btn--primary admin-btn--sm"
                    onClick={() => updateReviewStatus(rev.id, 'Approved')}
                  >
                    ✓ Approve Review
                  </button>
                )}
                {rev.status !== 'Rejected' && (
                  <button
                    className="admin-btn admin-btn--secondary admin-btn--sm"
                    onClick={() => updateReviewStatus(rev.id, 'Rejected')}
                  >
                    ✕ Reject
                  </button>
                )}
                <button
                  className={`admin-btn admin-btn--sm ${rev.isFeatured ? 'admin-btn--secondary' : 'admin-btn--ghost'}`}
                  onClick={() => toggleFeaturedReview(rev.id)}
                >
                  {rev.isFeatured ? '★ Unfeature' : '☆ Feature on Homepage'}
                </button>
              </div>

              <button
                className="admin-btn admin-btn--ghost admin-btn--sm"
                style={{ color: '#fb7185' }}
                onClick={() => setDeletingRevId(rev.id)}
              >
                🗑️ Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        isOpen={!!deletingRevId}
        onClose={() => setDeletingRevId(null)}
        onConfirm={() => {
          if (deletingRevId) {
            deleteReview(deletingRevId);
            setDeletingRevId(null);
          }
        }}
        title="Delete Customer Review?"
        message="Are you sure you want to delete this customer review? It will be removed permanently from the store."
        confirmText="Yes, Delete Review"
        danger={true}
      />
    </div>
  );
};

export default ReviewManagement;
