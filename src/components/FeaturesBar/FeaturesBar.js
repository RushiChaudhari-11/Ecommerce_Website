import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './FeaturesBar.css';
import { features } from '../../data/homeData';

gsap.registerPlugin(ScrollTrigger);

const FeaturesBar = () => {
  const barRef = useRef(null);

  useEffect(() => {
    const items = barRef.current?.querySelectorAll('.feature-item');
    if (!items) return;

    gsap.fromTo(items,
      { y: 30, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.6,
        stagger: 0.12,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: barRef.current,
          start: 'top 85%',
          once: true,
        }
      }
    );
  }, []);

  return (
    <section className="features-bar" ref={barRef}>
      <div className="container">
        <div className="features-grid">
          {features.map((f, i) => (
            <div key={i} className="feature-item">
              <div className="feature-item__icon">{f.icon}</div>
              <div className="feature-item__text">
                <h4>{f.title}</h4>
                <p>{f.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesBar;
