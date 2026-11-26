import React, { useState, useEffect } from 'react';
import './FloatingActions.css';

const PHONE_NUMBER = '+917676111222';
const DISPLAY_PHONE = '+91 76761 11222';
const WHATSAPP_NUMBER = '917676111222';
const WHATSAPP_MESSAGE = encodeURIComponent(
  'Hello Voylla! I am browsing your jewellery collection and need assistance.'
);

export const FloatingActions = () => {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 350);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <aside className="voylla-floating-actions" aria-label="Customer quick support">
      {/* 1. Back to Top Button (Aligned in same line & same size) */}
      <button
        type="button"
        className={`floating-btn floating-btn--scroll-top ${showScrollTop ? 'floating-btn--visible' : ''}`}
        onClick={scrollToTop}
        aria-label="Back to top"
        title="Scroll to top"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="18 15 12 9 6 15" />
        </svg>
        <span className="floating-tooltip">Back to top</span>
      </button>

      {/* 2. Official WhatsApp Button (Aligned in same line & same size) */}
      <a
        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE}`}
        target="_blank"
        rel="noopener noreferrer"
        className="floating-btn floating-btn--whatsapp"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.275.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824zm-3.423-14.416c-6.627 0-12 5.373-12 12 0 2.159.57 4.185 1.564 5.938l-1.664 6.082 6.241-1.637c1.7 1.01 3.684 1.617 5.859 1.617 6.627 0 12-5.373 12-12s-5.373-12-12-12zm0 21.6c-1.894 0-3.666-.546-5.166-1.488l-.371-.233-3.702.971.988-3.609-.256-.398c-1.042-1.623-1.623-3.553-1.623-5.643 0-5.302 4.316-9.6 9.6-9.6s9.6 4.298 9.6 9.6c0 5.302-4.316 9.6-9.6 9.6z" />
        </svg>
        <span className="floating-tooltip">Chat on WhatsApp</span>
      </a>

      {/* 3. Direct Phone Call Button (Aligned in same line & same size) */}
      <a
        href={`tel:${PHONE_NUMBER}`}
        className="floating-btn floating-btn--call"
        aria-label={`Call us at ${DISPLAY_PHONE}`}
        title={`Call: ${DISPLAY_PHONE}`}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
        <span className="floating-tooltip">Call: {DISPLAY_PHONE}</span>
      </a>
    </aside>
  );
};

export default FloatingActions;
