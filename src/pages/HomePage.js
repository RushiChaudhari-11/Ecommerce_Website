import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Header from '../components/Header/Header';
import HeroSlider from '../components/HeroSlider/HeroSlider';
import CategoryGrid from '../components/CategoryGrid/CategoryGrid';
import TrustBadges from '../components/TrustBadges/TrustBadges';
import ShopByStyle from '../components/ShopByStyle/ShopByStyle';
import BestSellers from '../components/BestSellers/BestSellers';
import CustomerReviews from '../components/CustomerReviews/CustomerReviews';
import JewelleryVideoBlog from '../components/JewelleryVideoBlog/JewelleryVideoBlog';
import ServiceBar from '../components/ServiceBar/ServiceBar';
import Footer from '../components/Footer/Footer';
import './HomePage.css';

gsap.registerPlugin(ScrollTrigger);

const HomePage = ({
  onNavigateWomen,
  onNavigateMen,
  onNavigateBestSellers,
  onNavigatePrecious,
  onSelectCategory,
  onSelectProduct,
}) => {
  useEffect(() => {
    // Refresh ScrollTrigger on mount
    ScrollTrigger.refresh();

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <div className="home-page">
      <Header
        currentRoute="home"
        onSelectProduct={onSelectProduct}
        onNavigate={(r, filterObj) =>
          r === 'women'
            ? onNavigateWomen(filterObj)
            : r === 'men'
              ? onNavigateMen && onNavigateMen(filterObj)
              : r === 'bestsellers'
                ? onNavigateBestSellers && onNavigateBestSellers()
                : r === 'precious'
                  ? onNavigatePrecious && onNavigatePrecious(filterObj)
                  : null
        }
      />

      {/* Hero Slider */}
      <HeroSlider />

      {/* Shop by Category (Single-Line Horizontal Scroll) */}
      <CategoryGrid onSelectCategory={(catName) => onSelectCategory && onSelectCategory(catName)} />

      {/* Voylla Heritage & Craftsmanship 4K Trust Badges */}
      <TrustBadges />

      {/* Shop By Style Curated Showcase */}
      <ShopByStyle
        onSelectStyle={(styleName) =>
          onNavigateWomen && onNavigateWomen({ occasion: styleName, category: 'All' })
        }
      />

      {/* Voylla Best Sellers Carousel Showcase with Expanded Earring & Ring Cards */}
      <BestSellers onSelectProduct={onSelectProduct} />

      {/* Voylla Authentic Customer Reviews Carousel with Client Photos */}
      <CustomerReviews />

      {/* Voylla 4K 60FPS Video Stories & Jewellery Styling Journal */}
      <JewelleryVideoBlog onSelectProduct={onSelectProduct} />

      {/* Voylla Black Luxury Guarantees / Service Strip */}
      <ServiceBar />

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default HomePage;
