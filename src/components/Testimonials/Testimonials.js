import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './Testimonials.css';
import { testimonials } from '../../data/homeData';

gsap.registerPlugin(ScrollTrigger);

const Testimonials = () => {
  const sectionRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    gsap.fromTo(sectionRef.current,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        }
      }
    );
  }, []);

  const goTo = (idx) => {
    gsap.to('.testimonial-card--active', { opacity: 0, x: -20, duration: 0.3, onComplete: () => setActiveIdx(idx) });
  };

  useEffect(() => {
    gsap.fromTo('.testimonial-card--active',
      { opacity: 0, x: 20 },
      { opacity: 1, x: 0, duration: 0.4, ease: 'power2.out' }
    );
  }, [activeIdx]);

  return (
    <section className="testimonials-section" ref={sectionRef}>
      <div className="testimonials-bg-pattern"></div>
      <div className="container">
        <div className="section-header">
          <p className="section-subtitle">Customer Stories</p>
          <h2 className="section-title">What Our Customers Say</h2>
          <div className="gold-divider"></div>
        </div>

        <div className="testimonials-wrapper">
          <div className="testimonials-grid">
            {testimonials.map((t, i) => (
              <div
                key={t.id}
                className={`testimonial-card ${i === activeIdx ? 'testimonial-card--active' : ''}`}
              >
                <div className="testimonial-card__quote">"</div>
                <div className="testimonial-card__stars">
                  {[...Array(t.rating)].map((_, si) => (
                    <span key={si} className="testimonial-star">★</span>
                  ))}
                </div>
                <p className="testimonial-card__text">{t.text}</p>
                <div className="testimonial-card__divider"></div>
                <div className="testimonial-card__author">
                  <div className="testimonial-card__avatar">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <strong className="testimonial-card__name">{t.name}</strong>
                    <span className="testimonial-card__location">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                      </svg>
                      {t.location}
                    </span>
                    <span className="testimonial-card__product">Purchased: {t.product}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Dots */}
          <div className="testimonial-dots">
            {testimonials.map((_, i) => (
              <button
                key={i}
                className={`testimonial-dot ${i === activeIdx ? 'testimonial-dot--active' : ''}`}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
        </div>

        {/* Trust Badges */}
        <div className="trust-badges">
          <div className="trust-badge">
            <span className="trust-badge__number">50K+</span>
            <span className="trust-badge__label">Happy Customers</span>
          </div>
          <div className="trust-divider"></div>
          <div className="trust-badge">
            <span className="trust-badge__number">10K+</span>
            <span className="trust-badge__label">Products</span>
          </div>
          <div className="trust-divider"></div>
          <div className="trust-badge">
            <span className="trust-badge__number">4.8★</span>
            <span className="trust-badge__label">Average Rating</span>
          </div>
          <div className="trust-divider"></div>
          <div className="trust-badge">
            <span className="trust-badge__number">15+</span>
            <span className="trust-badge__label">Years of Craft</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
