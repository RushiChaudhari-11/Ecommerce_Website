import React from 'react';
import { useShop } from '../../context/ShopContext';
import './Toast.css';

const Toast = () => {
  const { toast, setToast } = useShop();

  if (!toast) return null;

  return (
    <div className={`voylla-toast voylla-toast--${toast.type}`} role="status">
      <span className="voylla-toast__icon">
        {toast.type === 'success' ? '✓' : 'ℹ'}
      </span>
      <span className="voylla-toast__message">{toast.message}</span>
      {toast.action && (
        <button
          className="voylla-toast__action"
          onClick={() => {
            toast.action.onClick();
            setToast(null);
          }}
        >
          {toast.action.label}
        </button>
      )}
      <button
        className="voylla-toast__close"
        onClick={() => setToast(null)}
        aria-label="Close notification"
      >
        ✕
      </button>
    </div>
  );
};

export default Toast;
