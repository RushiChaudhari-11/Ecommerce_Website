import React, { useState, useEffect } from 'react';
import HomePage from './pages/HomePage';
import WomenPage from './pages/WomenPage';
import MenPage from './pages/MenPage';
import BestSellersPage from './pages/BestSellersPage';
import VoyllaPreciousPage from './pages/VoyllaPreciousPage';
import ProductDetailPage from './pages/ProductDetailPage';
import AdminLayout from './admin/AdminLayout';
import { AdminProvider } from './admin/AdminContext';
import { ShopProvider } from './context/ShopContext';
import CartDrawer from './components/CartDrawer/CartDrawer';
import WishlistDrawer from './components/WishlistDrawer/WishlistDrawer';
import CheckoutModal from './components/CheckoutModal/CheckoutModal';
import CustomerAuthModal from './components/CustomerAuthModal/CustomerAuthModal';
import Toast from './components/Toast/Toast';
import FloatingActions from './components/FloatingActions/FloatingActions';
import { auth } from './firebase/config';
import { trackWebsiteEvent } from './services/firestoreService';
import './App.css';

const CATEGORY_SLUGS = {
  'jewellery-sets': 'Jewellery Sets',
  'necklace-sets': 'Jewellery Sets',
  'necklace': 'Pendants',
  'earrings': 'Earrings',
  'rings': 'Rings',
  'ring': 'Rings',
  'bangles-bracelets': 'Bangles & Bracelet',
  'bangles-bracelet': 'Bangles & Bracelet',
  'bangles': 'Bangles & Bracelet',
  'pendants': 'Pendants',
  'mangalsutra': 'Mangalsutra',
  'silver-jewellery': 'Silver Jewellery',
  'lab-grown-diamonds': 'Lab Grown Diamonds',
  'hair-accessory': 'Hair Accessory',
  'hair-accessories': 'Hair Accessory',
  'maang-tikka': 'Hair Accessory',
  'nose-pin': 'Nose Pin',
  'nose-pins': 'Nose Pin',
  'nose-ring': 'Nose Pin',
  'anklet': 'Silver Jewellery',
  'anklets': 'Silver Jewellery',
  'bags': 'Bags',
  'watches': 'Watches',
};

function App() {
  const parseCurrentLocation = () => {
    const path = window.location.pathname;
    const hash = window.location.hash;

    // Check for admin dashboard match
    if (path.includes('/admin') || hash.includes('admin')) {
      return { route: 'admin', productId: null, category: 'All' };
    }

    // Check for product detail match (e.g. #product-1 or #/product/1 or /products/1)
    const productHashMatch = hash.match(/product[-/](\d+)/);
    const productPathMatch = path.match(/products\/(\d+)/);
    const matchedId = productHashMatch
      ? parseInt(productHashMatch[1], 10)
      : productPathMatch
        ? parseInt(productPathMatch[1], 10)
        : null;

    if (matchedId) {
      return { route: 'product', productId: matchedId, category: 'All' };
    }

    if (
      path.includes('voylla-precious') ||
      hash.includes('voylla-precious') ||
      hash.includes('#precious') ||
      hash.includes('#lab-grown-diamonds')
    ) {
      return { route: 'precious', productId: 201, category: 'All' };
    }

    if (
      path.includes('/collections/bestsellers') ||
      hash.includes('bestsellers') ||
      hash.includes('#best-sellers')
    ) {
      return { route: 'bestsellers', productId: 1, category: 'All' };
    }

    if (
      path.includes('/collections/the-mens-edit') ||
      path.includes('/collections/men') ||
      hash.includes('the-mens-edit') ||
      hash.includes('#men')
    ) {
      return { route: 'men', productId: 101, category: 'All' };
    }

    // Check for category route in path or hash
    for (const [slug, catName] of Object.entries(CATEGORY_SLUGS)) {
      if (
        path.includes(`/collections/${slug}`) ||
        hash.includes(`#${slug}`) ||
        hash.includes(`category-${slug}`)
      ) {
        if (catName === 'Lab Grown Diamonds') {
          return { route: 'precious', productId: 201, category: 'All' };
        }
        return { route: 'women', productId: 1, category: catName };
      }
    }

    // Check for style / occasion match in path, search, or hash
    const styleMatches = {
      'daily-wear': 'Daily Wear',
      'party-wear': 'Party Wear',
      'wedding': 'Wedding',
      'festive': 'Festive',
    };
    for (const [slug, occName] of Object.entries(styleMatches)) {
      if (
        path.includes(`style=${slug}`) ||
        path.includes(`style-${slug}`) ||
        hash.includes(`style-${slug}`) ||
        hash.includes(`style=${slug}`) ||
        window.location.search.includes(`style=${slug}`)
      ) {
        return { route: 'women', productId: 1, category: 'All', occasion: occName };
      }
    }

    if (
      path.includes('/collections/women') ||
      hash.includes('/collections/women') ||
      hash.includes('#women') ||
      hash.includes('dastaan')
    ) {
      return { route: 'women', productId: 1, category: 'All', occasion: 'All' };
    }

    return { route: 'home', productId: 1, category: 'All', occasion: 'All' };
  };

  const initialLoc = parseCurrentLocation();
  const [route, setRoute] = useState(initialLoc.route);
  const [selectedProductId, setSelectedProductId] = useState(initialLoc.productId);
  const [navFilterParams, setNavFilterParams] = useState({
    category: initialLoc.category || 'All',
    material: 'All',
    priceRange: 'All Prices',
    occasion: initialLoc.occasion || 'All',
    search: '',
    finish: 'All',
  });

  useEffect(() => {
    const handleLocationChange = () => {
      const loc = parseCurrentLocation();
      setRoute(loc.route);
      if (loc.productId) {
        setSelectedProductId(loc.productId);
      }
      if (loc.category || loc.occasion) {
        setNavFilterParams((prev) => ({
          ...prev,
          category: loc.category || 'All',
          occasion: loc.occasion || 'All',
        }));
      }
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  const navigateTo = (newRoute, pId, filterObjOrCat) => {
    setRoute(newRoute);
    let filters = {
      category: 'All',
      material: 'All',
      priceRange: 'All Prices',
      occasion: 'All',
      search: '',
      finish: 'All',
    };
    if (typeof filterObjOrCat === 'string') {
      filters.category = filterObjOrCat;
    } else if (typeof filterObjOrCat === 'object' && filterObjOrCat !== null) {
      filters = { ...filters, ...filterObjOrCat };
    }
    setNavFilterParams(filters);

    if (newRoute === 'admin') {
      window.history.pushState({}, '', '#admin');
    } else if (newRoute === 'product') {
      const targetId = pId || selectedProductId || 1;
      setSelectedProductId(targetId);
      window.history.pushState({}, '', `#/product/${targetId}`);
    } else if (newRoute === 'precious') {
      window.history.pushState({}, '', '/pages/voylla-precious');
    } else if (newRoute === 'bestsellers') {
      window.history.pushState({}, '', '/collections/bestsellers-women-jewellery');
    } else if (newRoute === 'women') {
      const targetCat = filters.category || 'All';
      if (targetCat !== 'All') {
        const slug = targetCat.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        window.history.pushState({}, '', `/collections/${slug}`);
      } else if (filters.occasion && filters.occasion !== 'All') {
        const occSlug = filters.occasion.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        window.history.pushState({}, '', `/collections/women?style=${occSlug}`);
      } else {
        window.history.pushState({}, '', '/collections/women');
      }
    } else if (newRoute === 'men') {
      window.history.pushState({}, '', '/collections/the-mens-edit');
    } else {
      window.history.pushState({}, '', '/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Track Real-Time Live Category Visits
    try {
      let catVisited = null;
      if (newRoute === 'men') catVisited = "Men's Edit";
      else if (newRoute === 'precious') catVisited = 'Voylla Precious (Lab Grown Diamonds)';
      else if (newRoute === 'bestsellers') catVisited = 'Best Sellers';
      else if (filters.category && filters.category !== 'All') catVisited = filters.category;

      if (catVisited) {
        const u = auth.currentUser;
        trackWebsiteEvent({
          type: 'view_category',
          userName: u ? (u.displayName || u.email?.split('@')[0]) : 'Guest Visitor',
          userEmail: u ? u.email : 'guest@store.visitor',
          userPhone: u ? (u.phoneNumber || '') : '',
          isRegistered: !!u,
          details: {
            categoryName: catVisited,
            route: newRoute,
          },
          timestamp: Date.now(),
          date: new Date().toISOString().split('T')[0],
        });
      }
    } catch (err) {
      console.warn('Category visit track notice:', err);
    }
  };

  const handleSelectProduct = (id) => {
    navigateTo('product', id);
  };

  const handleSelectCategory = (catName) => {
    if (catName === 'Lab Grown Diamonds') {
      navigateTo('precious');
    } else {
      navigateTo('women', null, catName);
    }
  };

  return (
    <AdminProvider>
      <ShopProvider>
        <div className="App">
          {route === 'admin' ? (
            <AdminLayout onNavigateStore={() => navigateTo('home')} />
          ) : route === 'product' ? (
            <ProductDetailPage
              productId={selectedProductId}
              onNavigateHome={() => navigateTo('home')}
              onNavigateWomen={(f) => navigateTo('women', null, f)}
              onNavigateMen={(f) => navigateTo('men', null, f)}
              onNavigateBestSellers={() => navigateTo('bestsellers')}
              onNavigatePrecious={(f) => navigateTo('precious', null, f)}
              onSelectProduct={handleSelectProduct}
            />
          ) : route === 'precious' ? (
            <VoyllaPreciousPage
              initialCategory={navFilterParams.category}
              initialFinish={navFilterParams.finish}
              initialSearch={navFilterParams.search}
              onNavigateHome={() => navigateTo('home')}
              onNavigateWomen={(f) => navigateTo('women', null, f)}
              onNavigateMen={(f) => navigateTo('men', null, f)}
              onNavigateBestSellers={() => navigateTo('bestsellers')}
              onSelectProduct={handleSelectProduct}
            />
          ) : route === 'bestsellers' ? (
            <BestSellersPage
              onNavigateHome={() => navigateTo('home')}
              onNavigateWomen={(f) => navigateTo('women', null, f)}
              onNavigateMen={(f) => navigateTo('men', null, f)}
              onNavigatePrecious={(f) => navigateTo('precious', null, f)}
              onSelectProduct={handleSelectProduct}
            />
          ) : route === 'women' ? (
            <WomenPage
              initialCategory={navFilterParams.category}
              initialMaterial={navFilterParams.material}
              initialPriceRange={navFilterParams.priceRange}
              initialOccasion={navFilterParams.occasion}
              initialSearch={navFilterParams.search}
              onNavigateHome={() => navigateTo('home')}
              onNavigateMen={(f) => navigateTo('men', null, f)}
              onNavigateBestSellers={() => navigateTo('bestsellers')}
              onNavigatePrecious={(f) => navigateTo('precious', null, f)}
              onSelectProduct={handleSelectProduct}
            />
          ) : route === 'men' ? (
            <MenPage
              initialCategory={navFilterParams.category}
              initialSearch={navFilterParams.search}
              onNavigateHome={() => navigateTo('home')}
              onNavigateWomen={(f) => navigateTo('women', null, f)}
              onNavigateBestSellers={() => navigateTo('bestsellers')}
              onNavigatePrecious={(f) => navigateTo('precious', null, f)}
              onSelectProduct={handleSelectProduct}
            />
          ) : (
            <HomePage
              onNavigateWomen={(f) => navigateTo('women', null, f)}
              onNavigateMen={(f) => navigateTo('men', null, f)}
              onNavigateBestSellers={() => navigateTo('bestsellers')}
              onNavigatePrecious={(f) => navigateTo('precious', null, f)}
              onSelectCategory={handleSelectCategory}
              onSelectProduct={handleSelectProduct}
            />
          )}

          {/* Global Drawers & Modals (Rendered only on customer storefront) */}
          {route !== 'admin' && (
            <>
              <CartDrawer onSelectProduct={handleSelectProduct} />
              <WishlistDrawer onSelectProduct={handleSelectProduct} />
              <CheckoutModal />
              <CustomerAuthModal />
              <Toast />
              <FloatingActions />
            </>
          )}
        </div>
      </ShopProvider>
    </AdminProvider>
  );
}

export default App;
