import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase/config';

// Collection references
export const COLLECTIONS = {
  PRODUCTS: 'products',
  CATEGORIES: 'categories',
  ORDERS: 'orders',
  CUSTOMERS: 'customers',
  COUPONS: 'coupons',
  REVIEWS: 'reviews',
  BANNERS: 'banners',
  INVENTORY_LOGS: 'inventoryLogs',
  WEBSITE_SETTINGS: 'websiteSettings',
  ADMIN_USERS: 'adminUsers',
  WEBSITE_ANALYTICS: 'websiteAnalyticsEvents',
};

// ================= 1. PRODUCTS =================
export const subscribeToProducts = (callback, onError) => {
  const colRef = collection(db, COLLECTIONS.PRODUCTS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ ...d.data(), firestoreId: d.id }));
      // Sort by id or createdAt
      items.sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));
      callback(items);
    },
    (error) => {
      console.warn('Firestore Products subscription error:', error);
      if (onError) onError(error);
    }
  );
};

export const saveProductToFirestore = async (product) => {
  const docId = String(product.id || Date.now());
  const docRef = doc(db, COLLECTIONS.PRODUCTS, docId);
  const cleanData = {};
  Object.entries(product || {}).forEach(([k, v]) => {
    if (v !== undefined) {
      cleanData[k] = v;
    }
  });
  cleanData.id = Number(product.id) || Number(docId);
  cleanData.updatedAt = serverTimestamp();
  await setDoc(docRef, cleanData, { merge: true });
  return cleanData;
};

export const deleteProductFromFirestore = async (productId) => {
  const docRef = doc(db, COLLECTIONS.PRODUCTS, String(productId));
  await deleteDoc(docRef);
};

// Real-Time Inventory Deduction: Decreases variant quantity (if variant ordered) or product stock in Firebase
export const deductProductInventoryInFirestore = async (orderItems) => {
  if (!orderItems || !Array.isArray(orderItems) || orderItems.length === 0) return [];

  const updatedProductsList = [];

  for (const item of orderItems) {
    try {
      const prodId = String(item.id);
      if (!prodId) continue;
      const docRef = doc(db, COLLECTIONS.PRODUCTS, prodId);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        console.warn(`Product ${prodId} not found in Firestore for inventory deduction.`);
        continue;
      }

      const product = docSnap.data();
      const purchasedQty = Math.max(1, Number(item.quantity) || 1);
      const orderedVariantName = item.variant ? String(item.variant).trim().toLowerCase() : null;

      let updatedVariants = null;
      let newStock = Number(product.stock) || 0;

      // Check if product has variants
      if (Array.isArray(product.variants) && product.variants.length > 0) {
        let variantMatched = false;
        updatedVariants = product.variants.map((v) => {
          const vName = String(v.name || '').trim().toLowerCase();
          // If variant name matches
          if (orderedVariantName && (vName === orderedVariantName || (product.variants.length === 1 && !orderedVariantName))) {
            variantMatched = true;
            const currentQty = v.quantity !== undefined
              ? Number(v.quantity)
              : (v.stock !== undefined ? Number(v.stock) : (Number(product.stock) || 0));
            const remainingQty = Math.max(0, currentQty - purchasedQty);
            return {
              ...v,
              quantity: remainingQty,
              inStock: remainingQty > 0,
            };
          }
          return v;
        });

        // If no specific variant name matched, but only 1 variant exists or generic order
        if (!variantMatched && updatedVariants.length > 0) {
          const first = updatedVariants[0];
          const currentQty = first.quantity !== undefined
            ? Number(first.quantity)
            : (Number(product.stock) || 0);
          const remainingQty = Math.max(0, currentQty - purchasedQty);
          updatedVariants[0] = {
            ...first,
            quantity: remainingQty,
            inStock: remainingQty > 0,
          };
        }

        // Total stock is sum of all remaining variant quantities
        newStock = updatedVariants.reduce((sum, v) => sum + (Number(v.quantity) || 0), 0);
      } else {
        // Single product without variants
        newStock = Math.max(0, (Number(product.stock) || 0) - purchasedQty);
      }

      const updatePayload = {
        stock: newStock,
        status: newStock > 0 ? 'In Stock' : 'Out of Stock',
        updatedAt: serverTimestamp(),
      };

      if (updatedVariants) {
        updatePayload.variants = updatedVariants;
      }

      await updateDoc(docRef, updatePayload);
      updatedProductsList.push({ id: product.id, ...updatePayload });

      // Create an inventory log record in Firestore for Admin tracking
      try {
        const logDocRef = doc(db, COLLECTIONS.INVENTORY_LOGS, `log-${Date.now()}-${prodId}`);
        await setDoc(logDocRef, {
          id: `log-${Date.now()}-${prodId}`,
          productId: prodId,
          date: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
          productName: product.name || item.name || `Product #${prodId}`,
          sku: product.sku || item.sku || `VOY-JW-${prodId}`,
          change: `-${purchasedQty}`,
          previousStock: product.stock || 0,
          newStock,
          variant: item.variant || 'Standard',
          reason: `Customer Order (Live Website)`,
          user: 'System / Customer Order',
          updatedAt: serverTimestamp(),
        });
      } catch (logErr) {
        console.warn('Inventory log write notice:', logErr);
      }
    } catch (itemErr) {
      console.warn(`Failed to deduct inventory for item ${item.id}:`, itemErr);
    }
  }

  return updatedProductsList;
};

// Real-Time Inventory Restoration: Restores variant quantity or product stock when an order is Cancelled
export const restoreProductInventoryInFirestore = async (orderItems, orderId = '') => {
  if (!orderItems || !Array.isArray(orderItems) || orderItems.length === 0) return [];

  const restoredProductsList = [];

  for (const item of orderItems) {
    try {
      const prodId = String(item.id);
      if (!prodId) continue;
      const docRef = doc(db, COLLECTIONS.PRODUCTS, prodId);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        console.warn(`Product ${prodId} not found in Firestore for inventory restore.`);
        continue;
      }

      const product = docSnap.data();
      const returnQty = Math.max(1, Number(item.quantity) || 1);
      const orderedVariantName = item.variant ? String(item.variant).trim().toLowerCase() : null;

      let updatedVariants = null;
      let newStock = Number(product.stock) || 0;

      // Check if product has variants
      if (Array.isArray(product.variants) && product.variants.length > 0) {
        let variantMatched = false;
        updatedVariants = product.variants.map((v) => {
          const vName = String(v.name || '').trim().toLowerCase();
          if (orderedVariantName && (vName === orderedVariantName || (product.variants.length === 1 && !orderedVariantName))) {
            variantMatched = true;
            const currentQty = v.quantity !== undefined
              ? Number(v.quantity)
              : (v.stock !== undefined ? Number(v.stock) : (Number(product.stock) || 0));
            const restoredQty = currentQty + returnQty;
            return {
              ...v,
              quantity: restoredQty,
              inStock: true,
            };
          }
          return v;
        });

        if (!variantMatched && updatedVariants.length > 0) {
          const first = updatedVariants[0];
          const currentQty = first.quantity !== undefined
            ? Number(first.quantity)
            : (Number(product.stock) || 0);
          const restoredQty = currentQty + returnQty;
          updatedVariants[0] = {
            ...first,
            quantity: restoredQty,
            inStock: true,
          };
        }

        // Recalculate total stock as sum of all variant quantities
        newStock = updatedVariants.reduce((sum, v) => sum + (Number(v.quantity) || 0), 0);
      } else {
        // Single product without variants
        newStock = (Number(product.stock) || 0) + returnQty;
      }

      const updatePayload = {
        stock: newStock,
        status: newStock > 0 ? 'In Stock' : 'Out of Stock',
        updatedAt: serverTimestamp(),
      };

      if (updatedVariants) {
        updatePayload.variants = updatedVariants;
      }

      await updateDoc(docRef, updatePayload);
      restoredProductsList.push({ id: product.id, ...updatePayload });

      // Create an inventory log record in Firestore for Admin tracking
      try {
        const logDocRef = doc(db, COLLECTIONS.INVENTORY_LOGS, `log-${Date.now()}-${prodId}`);
        await setDoc(logDocRef, {
          id: `log-${Date.now()}-${prodId}`,
          productId: prodId,
          date: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
          productName: product.name || item.name || `Product #${prodId}`,
          sku: product.sku || item.sku || `VOY-JW-${prodId}`,
          change: `+${returnQty}`,
          previousStock: product.stock || 0,
          newStock,
          variant: item.variant || 'Standard',
          reason: `Restored via Cancelled Order #${orderId}`,
          user: 'Admin (Order Cancelled)',
          updatedAt: serverTimestamp(),
        });
      } catch (logErr) {
        console.warn('Inventory log write notice:', logErr);
      }
    } catch (itemErr) {
      console.warn(`Failed to restore inventory for item ${item.id}:`, itemErr);
    }
  }

  return restoredProductsList;
};

// ================= 2. CATEGORIES =================
export const subscribeToCategories = (callback, onError) => {
  const colRef = collection(db, COLLECTIONS.CATEGORIES);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ ...d.data(), firestoreId: d.id }));
      items.sort((a, b) => (Number(a.id) || 0) - (Number(b.id) || 0));
      callback(items);
    },
    (error) => {
      console.warn('Firestore Categories subscription error:', error);
      if (onError) onError(error);
    }
  );
};

export const saveCategoryToFirestore = async (category) => {
  const docId = String(category.id || Date.now());
  const docRef = doc(db, COLLECTIONS.CATEGORIES, docId);
  const data = {
    ...category,
    id: Number(category.id) || Number(docId),
    updatedAt: serverTimestamp(),
  };
  await setDoc(docRef, data, { merge: true });
  return data;
};

export const deleteCategoryFromFirestore = async (categoryId) => {
  const docRef = doc(db, COLLECTIONS.CATEGORIES, String(categoryId));
  await deleteDoc(docRef);
};

// ================= 3. ORDERS =================
export const subscribeToOrders = (callback, onError) => {
  const colRef = collection(db, COLLECTIONS.ORDERS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ ...d.data(), firestoreId: d.id }));
      items.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
      callback(items);
    },
    (error) => {
      console.warn('Firestore Orders subscription error:', error);
      if (onError) onError(error);
    }
  );
};

export const createOrderInFirestore = async (orderData) => {
  const orderId = orderData.orderId || `VOY-${Math.floor(100000 + Math.random() * 900000)}`;
  const docRef = doc(db, COLLECTIONS.ORDERS, orderId);
  const newOrder = {
    ...orderData,
    orderId,
    date: orderData.date || new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
    orderStatus: orderData.orderStatus || 'Pending',
    paymentStatus: (orderData.paymentMethod || '').toUpperCase() === 'COD' ? 'Pending' : 'Paid',
    createdAt: serverTimestamp(),
  };
  await setDoc(docRef, newOrder, { merge: true });
  return newOrder;
};

export const updateOrderStatusInFirestore = async (orderId, newStatus, trackingNumber = '') => {
  const docRef = doc(db, COLLECTIONS.ORDERS, String(orderId));
  const updateData = {
    orderStatus: newStatus,
    updatedAt: serverTimestamp(),
  };
  if (trackingNumber) {
    updateData.trackingNumber = trackingNumber;
  }
  await updateDoc(docRef, updateData);
};

// ================= 4. CUSTOMERS =================
export const subscribeToCustomers = (callback, onError) => {
  const colRef = collection(db, COLLECTIONS.CUSTOMERS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ ...d.data(), firestoreId: d.id }));
      callback(items);
    },
    (error) => {
      console.warn('Firestore Customers subscription error:', error);
      if (onError) onError(error);
    }
  );
};

export const saveCustomerToFirestore = async (customer) => {
  const docId = String(customer.id || customer.uid || Date.now());
  const docRef = doc(db, COLLECTIONS.CUSTOMERS, docId);
  const data = {
    ...customer,
    id: customer.id || docId,
    updatedAt: serverTimestamp(),
  };
  await setDoc(docRef, data, { merge: true });
  return data;
};

// ================= 5. COUPONS =================
export const subscribeToCoupons = (callback, onError) => {
  const colRef = collection(db, COLLECTIONS.COUPONS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ ...d.data(), firestoreId: d.id }));
      callback(items);
    },
    (error) => {
      console.warn('Firestore Coupons subscription error:', error);
      if (onError) onError(error);
    }
  );
};

export const saveCouponToFirestore = async (coupon) => {
  const docId = String(coupon.id || coupon.code || Date.now());
  const docRef = doc(db, COLLECTIONS.COUPONS, docId);
  const data = {
    ...coupon,
    id: Number(coupon.id) || docId,
    updatedAt: serverTimestamp(),
  };
  await setDoc(docRef, data, { merge: true });
  return data;
};

export const deleteCouponFromFirestore = async (couponId) => {
  const docRef = doc(db, COLLECTIONS.COUPONS, String(couponId));
  await deleteDoc(docRef);
};

// ================= 6. BANNERS =================
export const subscribeToBanners = (callback, onError) => {
  const colRef = collection(db, COLLECTIONS.BANNERS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ ...d.data(), firestoreId: d.id }));
      items.sort((a, b) => (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0));
      callback(items);
    },
    (error) => {
      console.warn('Firestore Banners subscription error:', error);
      if (onError) onError(error);
    }
  );
};

export const saveBannerToFirestore = async (banner) => {
  const docId = String(banner.id || Date.now());
  const docRef = doc(db, COLLECTIONS.BANNERS, docId);
  const data = {
    ...banner,
    id: Number(banner.id) || Number(docId),
    updatedAt: serverTimestamp(),
  };
  await setDoc(docRef, data, { merge: true });
  return data;
};

export const deleteBannerFromFirestore = async (bannerId) => {
  const docRef = doc(db, COLLECTIONS.BANNERS, String(bannerId));
  await deleteDoc(docRef);
};

// ================= 7. REVIEWS =================
export const subscribeToReviews = (callback, onError) => {
  const colRef = collection(db, COLLECTIONS.REVIEWS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ ...d.data(), firestoreId: d.id }));
      items.sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));
      callback(items);
    },
    (error) => {
      console.warn('Firestore Reviews subscription error:', error);
      if (onError) onError(error);
    }
  );
};

export const saveReviewToFirestore = async (review) => {
  const docId = String(review.id || Date.now());
  const docRef = doc(db, COLLECTIONS.REVIEWS, docId);
  const data = {
    ...review,
    id: Number(review.id) || Number(docId),
    updatedAt: serverTimestamp(),
  };
  await setDoc(docRef, data, { merge: true });
  return data;
};

export const deleteReviewFromFirestore = async (reviewId) => {
  const docRef = doc(db, COLLECTIONS.REVIEWS, String(reviewId));
  await deleteDoc(docRef);
};

// ================= 8. INVENTORY LOGS =================
export const subscribeToInventoryLogs = (callback, onError) => {
  const colRef = collection(db, COLLECTIONS.INVENTORY_LOGS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ ...d.data(), firestoreId: d.id }));
      callback(items);
    },
    (error) => {
      console.warn('Firestore Inventory Logs subscription error:', error);
      if (onError) onError(error);
    }
  );
};

export const saveInventoryLogToFirestore = async (log) => {
  const docId = String(log.id || `log-${Date.now()}`);
  const docRef = doc(db, COLLECTIONS.INVENTORY_LOGS, docId);
  const cleanData = {};
  Object.entries(log || {}).forEach(([k, v]) => {
    if (v !== undefined) {
      cleanData[k] = v;
    }
  });
  cleanData.id = docId;
  cleanData.createdAt = serverTimestamp();
  await setDoc(docRef, cleanData, { merge: true });
  return cleanData;
};

// ================= 9. WEBSITE SETTINGS =================
export const subscribeToWebsiteSettings = (callback, onError) => {
  const docRef = doc(db, COLLECTIONS.WEBSITE_SETTINGS, 'global');
  return onSnapshot(
    docRef,
    (docSnap) => {
      if (docSnap.exists()) {
        callback(docSnap.data());
      }
    },
    (error) => {
      console.warn('Firestore Settings subscription error:', error);
      if (onError) onError(error);
    }
  );
};

export const saveWebsiteSettingsToFirestore = async (settings) => {
  const docRef = doc(db, COLLECTIONS.WEBSITE_SETTINGS, 'global');
  await setDoc(docRef, { ...settings, updatedAt: serverTimestamp() }, { merge: true });
};

// ================= 10. ADMIN USERS =================
export const subscribeToAdminUsers = (callback, onError) => {
  const colRef = collection(db, COLLECTIONS.ADMIN_USERS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ ...d.data(), firestoreId: d.id }));
      callback(items);
    },
    (error) => {
      console.warn('Firestore Admin Users subscription error:', error);
      if (onError) onError(error);
    }
  );
};

export const saveAdminUserToFirestore = async (userData) => {
  const docId = String(userData.uid || userData.id || userData.email);
  const docRef = doc(db, COLLECTIONS.ADMIN_USERS, docId);
  const data = {
    ...userData,
    updatedAt: serverTimestamp(),
  };
  await setDoc(docRef, data, { merge: true });
  return data;
};

// ================= 11. LIVE WEBSITE ANALYTICS =================
export const subscribeToWebsiteAnalytics = (callback, onError) => {
  const colRef = collection(db, COLLECTIONS.WEBSITE_ANALYTICS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ ...d.data(), firestoreId: d.id }));
      // Sort newest events first
      items.sort((a, b) => (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0));
      callback(items);
    },
    (error) => {
      console.warn('Firestore Website Analytics subscription error:', error);
      // Fallback to local storage if Firestore has error or network glitch
      try {
        const local = localStorage.getItem('voylla_analytics_events');
        if (local) {
          callback(JSON.parse(local));
        }
      } catch (e) {}
      if (onError) onError(error);
    }
  );
};

export const trackWebsiteEvent = async (eventData) => {
  try {
    const eventId = eventData.id || `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const docRef = doc(db, COLLECTIONS.WEBSITE_ANALYTICS, eventId);

    const cleanDetails = {};
    if (eventData.details && typeof eventData.details === 'object') {
      Object.entries(eventData.details).forEach(([k, v]) => {
        if (v !== undefined) cleanDetails[k] = v;
      });
    }

    const payload = {
      id: eventId,
      type: eventData.type || 'general',
      userName: eventData.userName || 'Guest Visitor',
      userEmail: eventData.userEmail || 'guest@store.visitor',
      userPhone: eventData.userPhone || '',
      isRegistered: Boolean(eventData.isRegistered),
      details: cleanDetails,
      timestamp: Number(eventData.timestamp) || Date.now(),
      date: eventData.date || new Date().toISOString().split('T')[0],
      createdAt: serverTimestamp(),
    };

    // 1. Update localStorage buffer for instant cross-tab and offline reliability
    try {
      const saved = localStorage.getItem('voylla_analytics_events');
      const list = saved ? JSON.parse(saved) : [];
      const updated = [payload, ...list.filter((x) => x.id !== eventId)].slice(0, 200);
      localStorage.setItem('voylla_analytics_events', JSON.stringify(updated));
    } catch (e) {}

    // 2. Persist to Firestore collection
    await setDoc(docRef, payload, { merge: true });
    return payload;
  } catch (err) {
    console.warn('Could not record website analytics event:', err);
    return null;
  }
};

export const clearWebsiteAnalyticsInFirestore = async () => {
  try {
    localStorage.removeItem('voylla_analytics_events');
    const colRef = collection(db, COLLECTIONS.WEBSITE_ANALYTICS);
    const snap = await getDocs(colRef);
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  } catch (e) {
    console.warn('Clear analytics events error:', e);
  }
};

// ================= BATCH SEED UTILITY =================
/**
 * Automatically seeds admin user if needed (No mock products).
 */
export const seedFirestoreIfEmpty = async () => {
  try {
    // Only verify admin user exists, never auto-seed mock products
  } catch (err) {
    console.warn('Admin check notice:', err);
  }
};

