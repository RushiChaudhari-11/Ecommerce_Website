import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  subscribeToProducts,
  createOrderInFirestore,
  deductProductInventoryInFirestore,
  trackWebsiteEvent,
} from '../services/firestoreService';
import {
  onAuthStateChange,
  loginCustomer,
  registerCustomer,
  resetPassword,
  logoutUser,
} from '../services/authService';

const ShopContext = createContext(null);

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
};

export const ShopProvider = ({ children }) => {
  // Store products purely loaded from Cloud Firestore / Admin (NO STATIC DATA)
  const [storeProducts, setStoreProducts] = useState([]);

  // Real-time Firestore synchronization for all customer catalog pages
  useEffect(() => {
    const unsub = subscribeToProducts((firestoreProducts) => {
      const prods = firestoreProducts || [];
      setStoreProducts(prods);
      try {
        if (prods.length === 0) {
          localStorage.removeItem('voylla_admin_products');
        } else {
          localStorage.setItem('voylla_admin_products', JSON.stringify(prods));
        }
      } catch (e) {}
    });
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  // Listen for storage events (e.g. from Admin updates in other tab or window)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'voylla_admin_products') {
        try {
          setStoreProducts(e.newValue ? JSON.parse(e.newValue) : []);
        } catch (err) {}
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const allProducts = storeProducts;

  // 1. Cart State (with localStorage persistence)
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('voylla_cart');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // 2. Wishlist State (with localStorage persistence)
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem('voylla_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Modals & Drawers States
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutItem, setCheckoutItem] = useState(null); // null means full cart checkout

  // Customer Authentication State
  const [customerUser, setCustomerUser] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Floating Toast Notification
  const [toast, setToast] = useState(null);

  // Sync Customer Auth with Firebase
  useEffect(() => {
    const unsub = onAuthStateChange((user) => {
      setCustomerUser(user);
    });
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  // Sync with localStorage
  useEffect(() => {
    try {
      localStorage.setItem('voylla_cart', JSON.stringify(cart));
    } catch (e) {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('voylla_wishlist', JSON.stringify(wishlist));
    } catch (e) {}
  }, [wishlist]);

  // Toast Helper
  const showToast = (message, type = 'info', action = null) => {
    setToast({ id: Date.now(), message, type, action });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Add To Cart
  const addToCart = (product, quantity = 1, variant = null, customPrice = null) => {
    if (!product) return;
    const selectedVariant = variant || (product.variants && product.variants[0]?.name) || 'Standard';
    const cartKey = `${product.id}-${selectedVariant}`;

    // Resolve price: customPrice -> variant.price -> product.price
    let resolvedPrice = Number(product.price) || 0;
    if (customPrice && Number(customPrice) > 0) {
      resolvedPrice = Number(customPrice);
    } else if (product.variants && product.variants.length > 0) {
      const vObj = product.variants.find((v) => (v.name || v) === selectedVariant);
      if (vObj && vObj.price && Number(vObj.price) > 0) {
        resolvedPrice = Number(vObj.price);
      }
    }

    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.cartKey === cartKey);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
          price: resolvedPrice,
        };
        return updated;
      }
      return [
        ...prev,
        {
          cartKey,
          id: product.id,
          product,
          name: product.name,
          price: resolvedPrice,
          originalPrice: product.originalPrice,
          image: product.image,
          category: product.category,
          variant: selectedVariant,
          quantity,
        },
      ];
    });

    showToast(`✓ "${product.name.substring(0, 28)}..." added to Bag`, 'success', {
      label: 'View Bag',
      onClick: () => setIsCartOpen(true),
    });

    // Real-Time Analytics Event Tracking
    try {
      trackWebsiteEvent({
        type: 'add_to_cart',
        userName: customerUser?.displayName || customerUser?.name || 'Guest Visitor',
        userEmail: customerUser?.email || 'guest@store.visitor',
        userPhone: customerUser?.phoneNumber || '',
        isRegistered: !!customerUser,
        details: {
          productId: product.id,
          productName: product.name || product.title,
          price: resolvedPrice,
          quantity: quantity,
          total: resolvedPrice * quantity,
          variant: selectedVariant,
          image: product.image || (product.images && product.images[0]) || '',
          category: product.category || 'Jewellery',
        },
        timestamp: Date.now(),
        date: new Date().toISOString().split('T')[0],
      });
    } catch (err) {
      console.warn('Analytics track notice:', err);
    }
  };

  // Update Quantity
  const updateCartQuantity = (cartKey, newQty) => {
    if (newQty <= 0) {
      removeFromCart(cartKey);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.cartKey === cartKey ? { ...item, quantity: Math.min(10, newQty) } : item
      )
    );
  };

  // Remove from Cart
  const removeFromCart = (cartKey) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
    showToast('Item removed from Bag', 'info');
  };

  // Clear Cart
  const clearCart = () => {
    setCart([]);
  };

  // Toggle Wishlist
  const toggleWishlist = (product) => {
    if (!product) return;
    const exists = wishlist.some((item) => item.id === product.id);
    if (exists) {
      setWishlist((prev) => prev.filter((item) => item.id !== product.id));
      showToast('Removed from Wishlist', 'info');
    } else {
      setWishlist((prev) => [...prev, product]);
      showToast(`♥ "${product.name.substring(0, 26)}..." saved to Wishlist`, 'success', {
        label: 'View Wishlist',
        onClick: () => setIsWishlistOpen(true),
      });
    }
  };

  // Check if item is in wishlist
  const isInWishlist = (id) => {
    return wishlist.some((item) => item.id === id);
  };

  // Move Wishlist item to Cart
  const moveWishlistToCart = (product) => {
    addToCart(product, 1);
    setWishlist((prev) => prev.filter((item) => item.id !== product.id));
  };

  // Buy Now Trigger (initiates checkout immediately)
  const triggerBuyNow = (product, quantity = 1, variant = null, customPrice = null) => {
    if (!product) return;
    const selectedVariant = variant || (product.variants && product.variants[0]?.name) || 'Standard';

    let resolvedPrice = Number(product.price) || 0;
    if (customPrice && Number(customPrice) > 0) {
      resolvedPrice = Number(customPrice);
    } else if (product.variants && product.variants.length > 0) {
      const vObj = product.variants.find((v) => (v.name || v) === selectedVariant);
      if (vObj && vObj.price && Number(vObj.price) > 0) {
        resolvedPrice = Number(vObj.price);
      }
    }

    setCheckoutItem({
      cartKey: `direct-${product.id}-${selectedVariant}`,
      id: product.id,
      product,
      name: product.name,
      price: resolvedPrice,
      originalPrice: product.originalPrice,
      image: product.image,
      category: product.category,
      variant: selectedVariant,
      quantity,
    });
    setIsCheckoutOpen(true);
  };

  // Direct Order Placement into Admin System and Cloud Firestore
  const createOrder = async (orderData) => {
    const newOrder = {
      ...orderData,
      orderId: orderData.orderId || `VOY-${Math.floor(100000 + Math.random() * 900000)}`,
      date: orderData.date || new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      orderStatus: 'Pending',
      paymentStatus: (orderData.paymentMethod || '').toUpperCase() === 'COD' ? 'Pending' : 'Paid',
      customerId: customerUser ? customerUser.uid : null,
      customerEmail: (orderData.customer && orderData.customer.email) || (customerUser && customerUser.email) || '',
    };

    // 1. Update localStorage for instant UI response across tabs
    try {
      const savedOrders = localStorage.getItem('voylla_admin_orders');
      const currentOrders = savedOrders ? JSON.parse(savedOrders) : [];
      localStorage.setItem('voylla_admin_orders', JSON.stringify([newOrder, ...currentOrders]));
    } catch (e) {
      console.warn('LocalStorage order write notice:', e);
    }

    // 2. Persist order to Cloud Firestore
    try {
      await createOrderInFirestore(newOrder);
    } catch (e) {
      console.warn('Firestore order write notice:', e);
    }

    // 3. Real-Time Inventory Deduction in Firebase Firestore
    try {
      await deductProductInventoryInFirestore(newOrder.items);
    } catch (e) {
      console.warn('Inventory deduction notice:', e);
    }

    return newOrder;
  };

  // Customer Auth Methods
  const loginCustomerAccount = async (email, password) => {
    const user = await loginCustomer(email, password);
    setCustomerUser(user);
    showToast(`Welcome back, ${user.displayName || user.email}!`, 'success');

    // Real-Time Analytics Event Tracking
    try {
      trackWebsiteEvent({
        type: 'sign_in',
        userName: user.displayName || user.email?.split('@')[0] || 'Customer',
        userEmail: user.email,
        userPhone: user.phoneNumber || '',
        isRegistered: true,
        details: {
          message: 'Customer signed in to store account',
        },
        timestamp: Date.now(),
        date: new Date().toISOString().split('T')[0],
      });
    } catch (e) {}

    return user;
  };

  const registerCustomerAccount = async (email, password, name, phone) => {
    const user = await registerCustomer(email, password, name, phone);
    setCustomerUser(user);
    showToast(`Account registered successfully. Welcome, ${name || email}!`, 'success');

    // Real-Time Analytics Event Tracking
    try {
      trackWebsiteEvent({
        type: 'sign_up',
        userName: name || email.split('@')[0],
        userEmail: email,
        userPhone: phone || '',
        isRegistered: true,
        details: {
          message: 'New customer account created',
          name,
          email,
          phone: phone || '',
        },
        timestamp: Date.now(),
        date: new Date().toISOString().split('T')[0],
      });
    } catch (e) {}

    return user;
  };

  const resetCustomerPassword = async (email) => {
    await resetPassword(email);
    showToast('Password reset link sent to your email.', 'info');
  };

  const logoutCustomerAccount = async () => {
    await logoutUser();
    setCustomerUser(null);
    showToast('Signed out of your account.', 'info');
  };

  // Cart Counts & Calculations
  const cartCount = useMemo(() => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  }, [cart]);

  const wishlistCount = wishlist.length;

  const cartSubtotal = useMemo(() => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  }, [cart]);

  const value = {
    allProducts,
    cart,
    wishlist,
    cartCount,
    wishlistCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    isWishlistOpen,
    setIsWishlistOpen,
    isCheckoutOpen,
    setIsCheckoutOpen,
    checkoutItem,
    setCheckoutItem,
    customerUser,
    isAuthModalOpen,
    setIsAuthModalOpen,
    loginCustomerAccount,
    registerCustomerAccount,
    resetCustomerPassword,
    logoutCustomerAccount,
    toast,
    setToast,
    showToast,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isInWishlist,
    moveWishlistToCart,
    triggerBuyNow,
    createOrder,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
};

export default ShopContext;
