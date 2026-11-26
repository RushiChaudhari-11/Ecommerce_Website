import React from 'react';
import './AdminComponents.css';

export const OrderStatusBadge = ({ status }) => {
  const normalized = (status || 'Pending').toLowerCase();

  let badgeClass = 'badge--amber';
  let dotColor = '#f59e0b';

  if (normalized === 'delivered' || normalized === 'paid' || normalized === 'active' || normalized === 'approved') {
    badgeClass = 'badge--emerald';
    dotColor = '#10b981';
  } else if (normalized === 'shipped') {
    badgeClass = 'badge--indigo';
    dotColor = '#6366f1';
  } else if (normalized === 'processing') {
    badgeClass = 'badge--purple';
    dotColor = '#8b5cf6';
  } else if (normalized === 'confirmed') {
    badgeClass = 'badge--blue';
    dotColor = '#3b82f6';
  } else if (normalized === 'cancelled' || normalized === 'blocked' || normalized === 'rejected' || normalized === 'out of stock') {
    badgeClass = 'badge--rose';
    dotColor = '#f43f5e';
  } else if (normalized === 'returned' || normalized === 'refunded' || normalized === 'disabled' || normalized === 'expired') {
    badgeClass = 'badge--slate';
    dotColor = '#94a3b8';
  }

  return (
    <span className={`admin-badge ${badgeClass}`}>
      <span className="badge-dot" style={{ backgroundColor: dotColor }} />
      {status}
    </span>
  );
};

export default OrderStatusBadge;
