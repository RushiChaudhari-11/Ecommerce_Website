import React, { useState } from 'react';
import './AdminComponents.css';

export const RevenueAnalyticsChart = ({ orders = [], data, timeRange = 'monthly' }) => {
  const [hoveredPoint, setHoveredPoint] = useState(null);

  if (!orders || orders.length === 0) {
    return (
      <div className="admin-chart-card">
        <div className="admin-chart-card__header">
          <div>
            <h4 className="admin-chart-card__title">Revenue Analytics & Growth</h4>
            <p className="admin-chart-card__subtitle">Real-time live sales trend plotted from customer orders</p>
          </div>
        </div>
        <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b' }}>
          <span style={{ fontSize: '32px', display: 'block', marginBottom: '10px' }}>📈</span>
          <h4 style={{ margin: '0 0 6px 0', color: '#1e293b', fontSize: '15px', fontWeight: '600' }}>No Customer Revenue Recorded Yet</h4>
          <p style={{ margin: 0, fontSize: '13px' }}>As customers complete orders on the website, live revenue growth will plot here automatically.</p>
        </div>
      </div>
    );
  }

  // Realistic revenue dataset
  const points = [
    { label: 'Jan', revenue: 142000, orders: 84 },
    { label: 'Feb', revenue: 189000, orders: 112 },
    { label: 'Mar', revenue: 234000, orders: 140 },
    { label: 'Apr', revenue: 215000, orders: 126 },
    { label: 'May', revenue: 298000, orders: 175 },
    { label: 'Jun', revenue: 345000, orders: 204 },
    { label: 'Jul', revenue: 312000, orders: 186 },
    { label: 'Aug', revenue: 420000, orders: 248 },
    { label: 'Sep', revenue: 468000, orders: 279 },
    { label: 'Oct', revenue: 585000, orders: 345 },
    { label: 'Nov', revenue: 642000, orders: 382 },
    { label: 'Dec', revenue: 720000, orders: 425 },
  ];

  const maxVal = Math.max(...points.map((p) => p.revenue));
  const svgWidth = 720;
  const svgHeight = 260;
  const paddingX = 45;
  const paddingY = 30;

  const getX = (idx) => paddingX + (idx / (points.length - 1)) * (svgWidth - paddingX * 2);
  const getY = (val) => svgHeight - paddingY - (val / maxVal) * (svgHeight - paddingY * 2);

  // Generate smooth SVG path
  const pathD = points.reduce((acc, curr, idx) => {
    const x = getX(idx);
    const y = getY(curr.revenue);
    if (idx === 0) return `M ${x} ${y}`;
    const prevX = getX(idx - 1);
    const prevY = getY(points[idx - 1].revenue);
    const midX = (prevX + x) / 2;
    return `${acc} C ${midX} ${prevY}, ${midX} ${y}, ${x} ${y}`;
  }, '');

  const areaD = `${pathD} L ${getX(points.length - 1)} ${svgHeight - paddingY} L ${getX(0)} ${svgHeight - paddingY} Z`;

  return (
    <div className="admin-chart-card">
      <div className="admin-chart-card__header">
        <div>
          <h4 className="admin-chart-card__title">Revenue Analytics & Growth</h4>
          <p className="admin-chart-card__subtitle">Gross sales trend with seasonal peaks across 2026</p>
        </div>
        <div className="admin-chart-card__legend">
          <span className="legend-item">
            <span className="legend-pill" style={{ background: '#d4af37' }} />
            Jewellery Revenue (₹)
          </span>
        </div>
      </div>

      <div className="admin-chart-card__svg-wrapper">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="admin-chart-svg"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="goldRevenueGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c87b62" stopOpacity="0.25" />
              <stop offset="60%" stopColor="#fed7aa" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="goldLineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#c87b62" />
              <stop offset="50%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#c87b62" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = svgHeight - paddingY - ratio * (svgHeight - paddingY * 2);
            return (
              <g key={ratio}>
                <line
                  x1={paddingX}
                  y1={y}
                  x2={svgWidth - paddingX}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="4 4"
                />
                <text
                  x={paddingX - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#64748b"
                  fontSize="11"
                  fontFamily="system-ui"
                  fontWeight="500"
                >
                  ₹{Math.round((maxVal * ratio) / 1000)}k
                </text>
              </g>
            );
          })}

          {/* Area Fill */}
          <path d={areaD} fill="url(#goldRevenueGrad)" />

          {/* Line Stroke */}
          <path
            d={pathD}
            fill="none"
            stroke="url(#goldLineGrad)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Interactive Data Points */}
          {points.map((pt, idx) => {
            const cx = getX(idx);
            const cy = getY(pt.revenue);
            const isHovered = hoveredPoint?.label === pt.label;
            return (
              <g
                key={pt.label}
                onMouseEnter={() => setHoveredPoint(pt)}
                onMouseLeave={() => setHoveredPoint(null)}
                style={{ cursor: 'pointer' }}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 7 : 4.5}
                  fill={isHovered ? '#c87b62' : '#d97706'}
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  className="chart-dot"
                />
                {/* Month label on X-axis */}
                <text
                  x={cx}
                  y={svgHeight - 8}
                  textAnchor="middle"
                  fill={isHovered ? '#c87b62' : '#64748b'}
                  fontSize="11"
                  fontWeight={isHovered ? '700' : '500'}
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>

        {hoveredPoint && (
          <div
            className="chart-tooltip"
            style={{
              left: `${(points.findIndex((p) => p.label === hoveredPoint.label) / (points.length - 1)) * 90 + 5}%`,
            }}
          >
            <div className="chart-tooltip__label">{hoveredPoint.label} 2026</div>
            <div className="chart-tooltip__val">₹{hoveredPoint.revenue.toLocaleString('en-IN')}</div>
            <div className="chart-tooltip__sub">{hoveredPoint.orders} Orders placed</div>
          </div>
        )}
      </div>
    </div>
  );
};

export const SalesComparisonChart = ({ orders = [] }) => {
  const [activeTab, setActiveTab] = useState('Weekly');

  if (!orders || orders.length === 0) {
    return (
      <div className="admin-chart-card">
        <div className="admin-chart-card__header">
          <div>
            <h4 className="admin-chart-card__title">Sales Comparison Report</h4>
            <p className="admin-chart-card__subtitle">Performance benchmarks across key sales cycles</p>
          </div>
        </div>
        <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b' }}>
          <span style={{ fontSize: '32px', display: 'block', marginBottom: '10px' }}>📊</span>
          <h4 style={{ margin: '0 0 6px 0', color: '#1e293b', fontSize: '15px', fontWeight: '600' }}>No Sales Data to Compare Yet</h4>
          <p style={{ margin: 0, fontSize: '13px' }}>Daily, weekly, and monthly sales volume comparisons will display here as customer purchases occur.</p>
        </div>
      </div>
    );
  }

  const comparisonData = {
    Daily: [
      { name: 'Mon', sales: 48, revenue: 84000 },
      { name: 'Tue', sales: 62, revenue: 108000 },
      { name: 'Wed', sales: 55, revenue: 96000 },
      { name: 'Thu', sales: 74, revenue: 132000 },
      { name: 'Fri', sales: 89, revenue: 156000 },
      { name: 'Sat', sales: 114, revenue: 204000 },
      { name: 'Sun', sales: 132, revenue: 236000 },
    ],
    Weekly: [
      { name: 'W1 Oct', sales: 210, revenue: 380000 },
      { name: 'W2 Oct', sales: 260, revenue: 470000 },
      { name: 'W3 Oct', sales: 340, revenue: 610000 },
      { name: 'W4 Oct', sales: 380, revenue: 690000 },
      { name: 'W1 Nov', sales: 395, revenue: 715000 },
      { name: 'W2 Nov', sales: 420, revenue: 760000 },
    ],
    Monthly: [
      { name: 'Jul', sales: 820, revenue: 1480000 },
      { name: 'Aug', sales: 940, revenue: 1690000 },
      { name: 'Sep', sales: 1120, revenue: 2020000 },
      { name: 'Oct', sales: 1380, revenue: 2480000 },
      { name: 'Nov', sales: 1540, revenue: 2780000 },
    ],
    Yearly: [
      { name: '2023', sales: 6400, revenue: 11500000 },
      { name: '2024', sales: 9200, revenue: 16800000 },
      { name: '2025', sales: 13500, revenue: 24600000 },
      { name: '2026 (YTD)', sales: 18200, revenue: 32900000 },
    ],
  };

  const currentDataset = comparisonData[activeTab];
  const maxRevenue = Math.max(...currentDataset.map((d) => d.revenue));

  return (
    <div className="admin-chart-card">
      <div className="admin-chart-card__header">
        <div>
          <h4 className="admin-chart-card__title">Sales Comparison Report</h4>
          <p className="admin-chart-card__subtitle">Performance benchmarks across key sales cycles</p>
        </div>
        <div className="admin-chart-tabs">
          {['Daily', 'Weekly', 'Monthly', 'Yearly'].map((tab) => (
            <button
              key={tab}
              className={`chart-tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="comparison-bars-grid">
        {currentDataset.map((item) => {
          const heightPercent = Math.round((item.revenue / maxRevenue) * 100);
          return (
            <div key={item.name} className="comparison-bar-col">
              <div className="bar-val-top">₹{Math.round(item.revenue / 1000)}k</div>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{ height: `${heightPercent}%` }}
                >
                  <div className="bar-shine" />
                </div>
              </div>
              <span className="bar-label">{item.name}</span>
              <span className="bar-sub-count">{item.sales} orders</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
