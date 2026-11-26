import React from 'react';
import './AdminComponents.css';

export const StatCard = ({
  title,
  value,
  subValue,
  change,
  isPositive = true,
  icon,
  accentColor = '#d4af37',
  onClick,
}) => {
  return (
    <div
      className={`admin-stat-card ${onClick ? 'admin-stat-card--clickable' : ''}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
    >
      <div className="admin-stat-card__header">
        <span className="admin-stat-card__title">{title}</span>
        <div
          className="admin-stat-card__icon-wrap"
          style={{
            background: `radial-gradient(circle, ${accentColor}25 0%, ${accentColor}08 100%)`,
            color: accentColor,
            borderColor: `${accentColor}40`,
          }}
        >
          {icon}
        </div>
      </div>

      <div className="admin-stat-card__body">
        <h3 className="admin-stat-card__value">{value}</h3>
        {subValue && <span className="admin-stat-card__sub">{subValue}</span>}
      </div>

      {change !== undefined && (
        <div className="admin-stat-card__footer">
          <span
            className={`admin-stat-card__trend ${
              isPositive ? 'admin-stat-card__trend--up' : 'admin-stat-card__trend--down'
            }`}
          >
            {isPositive ? '↗ +' : '↘ '}
            {change}
          </span>
          <span className="admin-stat-card__trend-label">vs last month</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
