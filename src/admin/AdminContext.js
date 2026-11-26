import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  initialAdminSettings,
  initialAdminUsers,
  initialCoupons,
  initialCustomers,
  initialOrders,
  initialReviews,
  initialCategoriesList,
  initialBanners,
} from './adminInitialData';
import {
  subscribeToProducts,
  saveProductToFirestore,
  deleteProductFromFirestore,
  deductProductInventoryInFirestore,
  restoreProductInventoryInFirestore,
  subscribeToCategories,
  saveCategoryToFirestore,
  deleteCategoryFromFirestore,
  subscribeToOrders,
  createOrderInFirestore,
  updateOrderStatusInFirestore,
  subscribeToCustomers,
  saveCustomerToFirestore,
  subscribeToCoupons,
  saveCouponToFirestore,
  deleteCouponFromFirestore,
  subscribeToBanners,
  saveBannerToFirestore,
  deleteBannerFromFirestore,
  subscribeToReviews,
  saveReviewToFirestore,
  deleteReviewFromFirestore,
  subscribeToInventoryLogs,
  saveInventoryLogToFirestore,
  subscribeToWebsiteSettings,
  saveWebsiteSettingsToFirestore,
  subscribeToAdminUsers,
  saveAdminUserToFirestore,
  subscribeToWebsiteAnalytics,
  clearWebsiteAnalyticsInFirestore,
} from '../services/firestoreService';
import { loginAdminUser, logoutUser, onAuthStateChange, verifyAdminRole } from '../services/authService';

const AdminContext = createContext(null);

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};

export const AdminProvider = ({ children }) => {
  // 1. Products State - strictly loaded from Firestore (NO static mock fallback)
  const [products, setProducts] = useState([]);

  // 2. Categories State - strictly loaded from Firestore
  const [categories, setCategories] = useState([]);

  // 3. Orders State - strictly loaded from Firestore
  const [orders, setOrders] = useState([]);

  // 4. Customers State - strictly loaded from Firestore
  const [customers, setCustomers] = useState([]);

  // 5. Coupons State - strictly loaded from Firestore
  const [coupons, setCoupons] = useState([]);

  // 6. Banners State - strictly loaded from Firestore
  const [banners, setBanners] = useState([]);

  // 7. Reviews State - strictly loaded from Firestore
  const [reviews, setReviews] = useState([]);

  // 8. Settings State
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('voylla_admin_settings');
      if (saved) return JSON.parse(saved);
    } catch (e) { }
    return initialAdminSettings;
  });

  // 9. Admin Team State
  const [adminUsers, setAdminUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('voylla_admin_team');
      if (saved) return JSON.parse(saved);
    } catch (e) { }
    return initialAdminUsers;
  });

  // 10. Admin Authentication State - ALWAYS null so Admin Login page is shown when clicking Admin
  const [adminAuth, setAdminAuth] = useState(null);

  // 11. Website Analytics Events - real-time live visitor intelligence
  const [analyticsEvents, setAnalyticsEvents] = useState(() => {
    try {
      const saved = localStorage.getItem('voylla_analytics_events');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // 11. Inventory Adjustment Logs - strictly loaded from Firestore
  const [inventoryLogs, setInventoryLogs] = useState([]);

  // 12. Toast Feedback
  const [adminToast, setAdminToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setAdminToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setAdminToast(null);
    }, 3500);
  }, []);

  // ================= FIRESTORE REAL-TIME SYNCHRONIZATION =================
  const isInitialMount = useRef(true);

  useEffect(() => {
    // Purge any legacy dummy mock data from localStorage
    try {
      ['voylla_admin_orders', 'voylla_admin_customers', 'voylla_inventory_logs', 'voylla_admin_products'].forEach((k) => {
        const v = localStorage.getItem(k);
        if (v && (v.includes('VOY-849201') || v.includes('cust-1') || v.includes('log-1') || v.includes('Phulwari'))) {
          localStorage.removeItem(k);
        }
      });
    } catch (e) {}
  }, []);

  useEffect(() => {
    // Real-time Firestore Subscriptions
    const unsubProducts = subscribeToProducts((firestoreProducts) => {
      const prods = firestoreProducts || [];
      setProducts(prods);
      try {
        if (prods.length === 0) {
          localStorage.removeItem('voylla_admin_products');
        } else {
          localStorage.setItem('voylla_admin_products', JSON.stringify(prods));
        }
      } catch (e) {}
    });

    const unsubCategories = subscribeToCategories((firestoreCategories) => {
      setCategories(firestoreCategories || []);
    });

    const unsubOrders = subscribeToOrders((firestoreOrders) => {
      const ords = firestoreOrders || [];
      setOrders(ords);
      try {
        if (ords.length === 0) {
          localStorage.removeItem('voylla_admin_orders');
        } else {
          localStorage.setItem('voylla_admin_orders', JSON.stringify(ords));
        }
      } catch (e) {}
    });

    const unsubCustomers = subscribeToCustomers((firestoreCustomers) => {
      const custs = firestoreCustomers || [];
      setCustomers(custs);
      try {
        if (custs.length === 0) {
          localStorage.removeItem('voylla_admin_customers');
        } else {
          localStorage.setItem('voylla_admin_customers', JSON.stringify(custs));
        }
      } catch (e) {}
    });

    const unsubCoupons = subscribeToCoupons((firestoreCoupons) => {
      setCoupons(firestoreCoupons || []);
    });

    const unsubBanners = subscribeToBanners((firestoreBanners) => {
      setBanners(firestoreBanners || []);
    });

    const unsubReviews = subscribeToReviews((firestoreReviews) => {
      setReviews(firestoreReviews || []);
    });

    const unsubLogs = subscribeToInventoryLogs((firestoreLogs) => {
      const logs = firestoreLogs || [];
      setInventoryLogs(logs);
      try {
        if (logs.length === 0) {
          localStorage.removeItem('voylla_inventory_logs');
        } else {
          localStorage.setItem('voylla_inventory_logs', JSON.stringify(logs));
        }
      } catch (e) {}
    });

    const unsubSettings = subscribeToWebsiteSettings((firestoreSettings) => {
      if (firestoreSettings) {
        setSettings((prev) => ({ ...prev, ...firestoreSettings }));
      }
    });

    const unsubAdminUsers = subscribeToAdminUsers((firestoreAdmins) => {
      if (firestoreAdmins && firestoreAdmins.length > 0) {
        setAdminUsers(firestoreAdmins);
      }
    });

    const unsubAnalytics = subscribeToWebsiteAnalytics((firestoreEvents) => {
      if (firestoreEvents) {
        setAnalyticsEvents(firestoreEvents);
      }
    });

    // 3. Listen to Firebase Auth state (keep sync but do not bypass login screen)
    const unsubAuth = onAuthStateChange(async (firebaseUser) => {
      if (!firebaseUser) {
        setAdminAuth(null);
      }
    });

    return () => {
      unsubProducts();
      unsubCategories();
      unsubOrders();
      unsubCustomers();
      unsubCoupons();
      unsubBanners();
      unsubReviews();
      unsubLogs();
      unsubSettings();
      unsubAdminUsers();
      unsubAnalytics();
      unsubAuth();
    };
  }, []);

  // Sync state changes with localStorage for offline resiliency
  useEffect(() => {
    try {
      if (products.length === 0) {
        localStorage.removeItem('voylla_admin_products');
      } else {
        localStorage.setItem('voylla_admin_products', JSON.stringify(products));
      }
    } catch (e) { }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem('voylla_admin_categories', JSON.stringify(categories));
    } catch (e) { }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem('voylla_admin_orders', JSON.stringify(orders));
    } catch (e) { }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem('voylla_admin_customers', JSON.stringify(customers));
    } catch (e) { }
  }, [customers]);

  useEffect(() => {
    try {
      localStorage.setItem('voylla_admin_coupons', JSON.stringify(coupons));
    } catch (e) { }
  }, [coupons]);

  useEffect(() => {
    try {
      localStorage.setItem('voylla_admin_banners', JSON.stringify(banners));
    } catch (e) { }
  }, [banners]);

  useEffect(() => {
    try {
      localStorage.setItem('voylla_admin_reviews', JSON.stringify(reviews));
    } catch (e) { }
  }, [reviews]);

  useEffect(() => {
    try {
      localStorage.setItem('voylla_admin_settings', JSON.stringify(settings));
    } catch (e) { }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem('voylla_admin_team', JSON.stringify(adminUsers));
    } catch (e) { }
  }, [adminUsers]);

  useEffect(() => {
    try {
      localStorage.setItem('voylla_admin_auth', JSON.stringify(adminAuth));
    } catch (e) { }
  }, [adminAuth]);

  useEffect(() => {
    try {
      localStorage.setItem('voylla_inventory_logs', JSON.stringify(inventoryLogs));
    } catch (e) { }
  }, [inventoryLogs]);

  // ================= PRODUCT OPERATIONS (FIRESTORE) =================
  const addProduct = useCallback(async (productData) => {
    const nextId = products.length > 0 ? Math.max(...products.map((p) => Number(p.id) || 0)) + 1 : 1;
    const price = Number(productData.price) || 999;
    const originalPrice = Number(productData.originalPrice) || Math.round(price * 1.5);
    const discount = originalPrice > price ? `${Math.round(((originalPrice - price) / originalPrice) * 100)}%` : '0%';
    const stock = Number(productData.stock) || 10;
    const sku = productData.sku || `VOY-JW-${nextId.toString().padStart(4, '0')}`;

    const newProduct = {
      ...productData,
      id: nextId,
      price,
      originalPrice,
      discount,
      stock,
      sku,
      barcode: productData.barcode || `890${Math.floor(100000000 + Math.random() * 900000000)}`,
      rating: productData.rating || 5.0,
      reviewsCount: productData.reviewsCount || 0,
      status: stock > 0 ? 'In Stock' : 'Out of Stock',
      image: productData.image || '/images/products/phulwari-choker-set.jpg',
      secondaryImage: productData.secondaryImage || productData.image || '/images/products/phulwari-choker-set.jpg',
      gallery: productData.gallery || [productData.image || '/images/products/phulwari-choker-set.jpg'],
    };

    // Optimistic UI update & immediate local persistence
    setProducts((prev) => {
      const updated = [newProduct, ...prev];
      try {
        localStorage.setItem('voylla_admin_products', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    // Record inventory logs for initial stock
    const variantLogs = [];
    if (Array.isArray(newProduct.variants) && newProduct.variants.length > 0) {
      newProduct.variants.forEach((v) => {
        const vName = typeof v === 'object' ? v.name : v;
        const vQty = typeof v === 'object' && v.quantity !== undefined ? Number(v.quantity) : stock;
        variantLogs.push({
          id: `log-${Date.now()}-${nextId}-${String(vName || 'var').replace(/[^a-zA-Z0-9]/g, '_')}-${Math.random().toString(36).substr(2, 4)}`,
          productId: String(nextId),
          productName: newProduct.name,
          sku: newProduct.sku,
          change: `+${vQty}`,
          previousStock: 0,
          newStock: vQty,
          variant: vName,
          date: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
          timestamp: Date.now(),
          reason: 'Initial Product Variant Stock',
          user: adminAuth ? adminAuth.name : 'Admin',
        });
      });
    } else {
      variantLogs.push({
        id: `log-${Date.now()}-${nextId}`,
        productId: String(nextId),
        productName: newProduct.name,
        sku: newProduct.sku,
        change: `+${stock}`,
        previousStock: 0,
        newStock: stock,
        variant: 'Standard',
        date: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
        timestamp: Date.now(),
        reason: 'New Product Added',
        user: adminAuth ? adminAuth.name : 'Admin',
      });
    }
    setInventoryLogs((prev) => [...variantLogs, ...prev]);

    // Persist to Cloud Firestore
    try {
      await saveProductToFirestore(newProduct);
      for (const vl of variantLogs) {
        try {
          await saveInventoryLogToFirestore(vl);
        } catch (logErr) {}
      }
    } catch (err) {
      console.error('Firestore product write error:', err);
      showToast('Error saving to Firebase: ' + (err.message || err), 'error');
      throw err;
    }

    showToast(`Product "${newProduct.name}" added successfully to Firestore!`);
    return newProduct;
  }, [products, adminAuth, showToast]);

  const updateProduct = useCallback(async (id, updatedFields) => {
    let updatedProductData = null;
    const existingProduct = products.find((p) => String(p.id) === String(id));
    const newLogs = [];

    // Track stock and variant quantity changes
    if (existingProduct) {
      const pName = updatedFields.name || existingProduct.name;
      const pSku = updatedFields.sku || existingProduct.sku || `VOY-JW-${id}`;
      const nowStr = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

      // 1. If product has variants
      if (Array.isArray(updatedFields.variants) && updatedFields.variants.length > 0) {
        const oldVariants = Array.isArray(existingProduct.variants) ? existingProduct.variants : [];

        updatedFields.variants.forEach((newV) => {
          const vName = typeof newV === 'object' ? newV.name : newV;
          const newQty = typeof newV === 'object' && newV.quantity !== undefined ? Number(newV.quantity) : 0;

          // Find old variant by name
          const oldV = oldVariants.find((ov) => {
            const ovName = typeof ov === 'object' ? ov.name : ov;
            return ovName && vName && ovName.trim().toLowerCase() === vName.trim().toLowerCase();
          });

          const oldQty = oldV
            ? (typeof oldV === 'object' && oldV.quantity !== undefined ? Number(oldV.quantity) : (Number(existingProduct.stock) || 0))
            : 0;

          if (!oldV || oldQty !== newQty) {
            const diff = newQty - oldQty;
            newLogs.push({
              id: `log-${Date.now()}-${id}-${String(vName || 'var').replace(/[^a-zA-Z0-9]/g, '_')}-${Math.random().toString(36).substr(2, 4)}`,
              productId: String(id),
              productName: pName,
              sku: pSku,
              change: diff > 0 ? `+${diff}` : `${diff}`,
              previousStock: oldQty,
              newStock: newQty,
              variant: vName,
              date: nowStr,
              timestamp: Date.now(),
              reason: !oldV ? 'New Variant Added via Product Edit' : 'Product Variant Quantity Update',
              user: adminAuth ? adminAuth.name : 'Admin',
            });
          }
        });
      } else {
        // 2. Product has NO variants (Standard single item)
        const oldStock = Number(existingProduct.stock) || 0;
        const newStock = updatedFields.stock !== undefined ? Number(updatedFields.stock) : oldStock;

        if (oldStock !== newStock) {
          const diff = newStock - oldStock;
          newLogs.push({
            id: `log-${Date.now()}-${id}-std-${Math.random().toString(36).substr(2, 4)}`,
            productId: String(id),
            productName: pName,
            sku: pSku,
            change: diff > 0 ? `+${diff}` : `${diff}`,
            previousStock: oldStock,
            newStock: newStock,
            variant: 'Standard',
            date: nowStr,
            timestamp: Date.now(),
            reason: 'Product Stock Update',
            user: adminAuth ? adminAuth.name : 'Admin',
          });
        }
      }
    }

    setProducts((prev) =>
      prev.map((p) => {
        if (String(p.id) === String(id)) {
          const price = updatedFields.price !== undefined ? Number(updatedFields.price) : p.price;
          const originalPrice = updatedFields.originalPrice !== undefined ? Number(updatedFields.originalPrice) : p.originalPrice;
          const discount = originalPrice > price ? `${Math.round(((originalPrice - price) / originalPrice) * 100)}%` : '0%';
          const stock = updatedFields.stock !== undefined ? Number(updatedFields.stock) : p.stock;
          updatedProductData = {
            ...p,
            ...updatedFields,
            price,
            originalPrice,
            discount,
            stock,
            status: stock > 0 ? 'In Stock' : 'Out of Stock',
          };
          return updatedProductData;
        }
        return p;
      })
    );

    if (newLogs.length > 0) {
      setInventoryLogs((prev) => [...newLogs, ...prev]);
    }

    if (updatedProductData) {
      try {
        await saveProductToFirestore(updatedProductData);
        for (const log of newLogs) {
          try {
            await saveInventoryLogToFirestore(log);
          } catch (logErr) {
            console.warn('Inventory log save notice:', logErr);
          }
        }
      } catch (err) {
        console.warn('Firestore product update notice:', err);
      }
    }

    showToast('Product updated successfully in Firestore!');
  }, [products, adminAuth, showToast]);

  const deleteProduct = useCallback(async (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    try {
      await deleteProductFromFirestore(id);
    } catch (err) {
      console.warn('Firestore product delete notice:', err);
    }
    showToast('Product deleted from inventory', 'info');
  }, [showToast]);

  const adjustStock = useCallback(async (id, adjustment, reason = 'Manual Inventory Adjustment', variantName = null) => {
    let updatedProduct = null;
    let logItem = null;

    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const previousStock = Number(p.stock) || 0;
          let newStock = Math.max(0, previousStock + adjustment);
          let updatedVariants = null;

          if (Array.isArray(p.variants) && p.variants.length > 0) {
            if (variantName) {
              updatedVariants = p.variants.map((v) => {
                const vName = typeof v === 'object' ? v.name : v;
                if (vName === variantName) {
                  const currentVarQty = Number(v.quantity) || 0;
                  const newVarQty = Math.max(0, currentVarQty + adjustment);
                  return typeof v === 'object'
                    ? { ...v, quantity: newVarQty, inStock: newVarQty > 0 }
                    : { name: v, quantity: newVarQty, inStock: newVarQty > 0 };
                }
                return v;
              });
              newStock = updatedVariants.reduce((sum, v) => sum + (Number(v.quantity) || 0), 0);
            } else {
              updatedVariants = p.variants.map((v, i) => {
                if (i === 0) {
                  const currentVarQty = Number(v.quantity) || 0;
                  const newVarQty = Math.max(0, currentVarQty + adjustment);
                  return typeof v === 'object'
                    ? { ...v, quantity: newVarQty, inStock: newVarQty > 0 }
                    : { name: v, quantity: newVarQty, inStock: newVarQty > 0 };
                }
                return v;
              });
              newStock = updatedVariants.reduce((sum, v) => sum + (Number(v.quantity) || 0), 0);
            }
          }

          logItem = {
            id: `log-${Date.now()}-${p.id}`,
            productId: p.id,
            date: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
            timestamp: Date.now(),
            productName: p.name,
            sku: p.sku || `VOY-JW-${p.id}`,
            change: adjustment > 0 ? `+${adjustment}` : `${adjustment}`,
            previousStock,
            newStock,
            variant: variantName || 'Standard / All',
            reason,
            user: adminAuth ? adminAuth.name : 'Admin',
          };

          setInventoryLogs((logs) => [logItem, ...logs]);

          updatedProduct = {
            ...p,
            stock: newStock,
            status: newStock > 0 ? 'In Stock' : 'Out of Stock',
          };
          if (updatedVariants) {
            updatedProduct.variants = updatedVariants;
          }
          return updatedProduct;
        }
        return p;
      })
    );

    if (updatedProduct) {
      try {
        await saveProductToFirestore(updatedProduct);
        if (logItem) await saveInventoryLogToFirestore(logItem);
      } catch (err) {
        console.warn('Firestore stock adjust notice:', err);
      }
    }

    showToast(`Stock updated successfully`);
  }, [adminAuth, showToast]);

  const clearAllProducts = useCallback(async () => {
    if (!window.confirm('Are you sure you want to delete ALL products from Firestore and local cache? This will clear all mock/dummy products so you can start completely fresh.')) {
      return;
    }
    setProducts([]);
    try {
      localStorage.removeItem('voylla_admin_products');
      const { collection, getDocs, writeBatch } = await import('firebase/firestore');
      const { db } = await import('../firebase/config');
      const snap = await getDocs(collection(db, 'products'));
      const batch = writeBatch(db);
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    } catch (err) {
      console.warn('Error clearing products in Firestore:', err);
    }
    showToast('All products cleared from Firebase. Ready for your products!', 'info');
  }, [showToast]);

  // ================= CATEGORY OPERATIONS (FIRESTORE) =================
  const addCategory = useCallback(async (catData) => {
    const nextId = categories.length > 0 ? Math.max(...categories.map((c) => Number(c.id) || 0)) + 1 : 1;
    const newCat = {
      ...catData,
      id: nextId,
      slug: catData.slug || catData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      displayOrder: catData.displayOrder || categories.length + 1,
      isActive: catData.isActive !== undefined ? catData.isActive : true,
      image: catData.image || '/images/categories/jewellery-sets.png',
    };
    setCategories((prev) => [...prev, newCat]);
    try {
      await saveCategoryToFirestore(newCat);
    } catch (e) {
      console.warn('Firestore category write notice:', e);
    }
    showToast(`Category "${newCat.name}" created!`);
  }, [categories, showToast]);

  const updateCategory = useCallback(async (id, updatedFields) => {
    let updatedCat = null;
    setCategories((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          updatedCat = { ...c, ...updatedFields };
          return updatedCat;
        }
        return c;
      })
    );
    if (updatedCat) {
      try {
        await saveCategoryToFirestore(updatedCat);
      } catch (e) {
        console.warn('Firestore category update notice:', e);
      }
    }
    showToast('Category updated!');
  }, [showToast]);

  const deleteCategory = useCallback(async (id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    try {
      await deleteCategoryFromFirestore(id);
    } catch (e) {
      console.warn('Firestore category delete notice:', e);
    }
    showToast('Category deleted', 'info');
  }, [showToast]);

  const toggleCategoryStatus = useCallback((id) => {
    setCategories((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const updated = { ...c, isActive: !c.isActive };
          saveCategoryToFirestore(updated).catch(() => {});
          return updated;
        }
        return c;
      })
    );
  }, []);

  // ================= ORDER OPERATIONS (FIRESTORE) =================
  const addOrder = useCallback(async (orderData) => {
    const orderId = orderData.orderId || `VOY-${Math.floor(100000 + Math.random() * 900000)}`;
    const newOrder = {
      ...orderData,
      orderId,
      date: orderData.date || new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      orderStatus: orderData.orderStatus || 'Pending',
      paymentStatus: (orderData.paymentMethod || '').toUpperCase() === 'COD' ? 'Pending' : 'Paid',
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Update customer records or add new customer if doesn't exist
    if (orderData.customerName || orderData.customerEmail) {
      setCustomers((prev) => {
        const existing = prev.find(
          (c) =>
            (c.email && c.email.toLowerCase() === (orderData.customerEmail || '').toLowerCase()) ||
            (c.phone && c.phone === orderData.customerPhone)
        );
        if (existing) {
          const updated = prev.map((c) =>
            c.id === existing.id
              ? {
                ...c,
                totalOrders: c.totalOrders + 1,
                totalSpent: c.totalSpent + (orderData.total || 0),
              }
              : c
          );
          saveCustomerToFirestore(updated.find((c) => c.id === existing.id)).catch(() => {});
          return updated;
        } else {
          const newCust = {
            id: `cust-${Date.now()}`,
            name: orderData.customerName || 'Valued Customer',
            email: orderData.customerEmail || 'customer@gmail.com',
            phone: orderData.customerPhone || '+91 98000 00000',
            city: orderData.city || 'Mumbai',
            state: orderData.state || 'Maharashtra',
            pincode: orderData.pincode || '400001',
            totalOrders: 1,
            totalSpent: orderData.total || 0,
            joinedDate: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
            status: 'Active',
            avatar: (orderData.customerName || 'VC').substring(0, 2).toUpperCase(),
          };
          saveCustomerToFirestore(newCust).catch(() => {});
          return [newCust, ...prev];
        }
      });
    }

    // Auto deduct inventory for purchased items
    if (orderData.items && Array.isArray(orderData.items)) {
      try {
        await deductProductInventoryInFirestore(orderData.items);
      } catch (e) {
        console.warn('Inventory deduction notice:', e);
      }
    }

    // Save to Firestore
    try {
      await createOrderInFirestore(newOrder);
    } catch (e) {
      console.warn('Firestore order write notice:', e);
    }

    showToast(`New order #${orderId} received!`);
    return newOrder;
  }, [adjustStock, showToast]);

  const updateOrderStatus = useCallback(async (orderId, newStatus) => {
    let orderToRestore = null;

    setOrders((prev) =>
      prev.map((o) => {
        if (o.orderId === orderId) {
          let updatedPaymentStatus = o.paymentStatus;
          if (newStatus === 'Delivered' && o.paymentMethod === 'COD') {
            updatedPaymentStatus = 'Paid';
          } else if (newStatus === 'Cancelled' || newStatus === 'Returned') {
            if (o.paymentStatus === 'Paid') {
              updatedPaymentStatus = 'Refunded';
            }
          }

          // If status is changed to Cancelled, check if inventory should be restored
          if (newStatus === 'Cancelled' && o.orderStatus !== 'Cancelled' && !o.inventoryRestored) {
            orderToRestore = o;
          }

          return {
            ...o,
            orderStatus: newStatus,
            paymentStatus: updatedPaymentStatus,
            ...(orderToRestore ? { inventoryRestored: true } : {}),
          };
        }
        return o;
      })
    );

    // If order was cancelled, restore variant quantity or total product stock in Firestore
    if (orderToRestore && orderToRestore.items && Array.isArray(orderToRestore.items)) {
      try {
        await restoreProductInventoryInFirestore(orderToRestore.items, orderId);
        showToast(`Stock restored in Firebase for cancelled order #${orderId}`);
      } catch (err) {
        console.warn('Inventory restore error:', err);
      }
    }

    try {
      await updateOrderStatusInFirestore(orderId, newStatus);
    } catch (e) {
      console.warn('Firestore order status update notice:', e);
    }

    showToast(`Order ${orderId} status updated to "${newStatus}"`);
  }, [showToast]);

  const updateOrderTracking = useCallback(async (orderId, trackingId, courierName) => {
    setOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, trackingId, courierName } : o))
    );

    try {
      await updateOrderStatusInFirestore(orderId, 'Shipped', `${courierName}: ${trackingId}`);
    } catch (e) {
      console.warn('Firestore tracking update notice:', e);
    }

    showToast(`Tracking details saved for order ${orderId}`);
  }, [showToast]);

  const deleteOrder = useCallback((orderId) => {
    setOrders((prev) => prev.filter((o) => o.orderId !== orderId));
    showToast(`Order ${orderId} removed`, 'info');
  }, [showToast]);

  // ================= CUSTOMER OPERATIONS =================
  const toggleCustomerStatus = useCallback((customerId) => {
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id === customerId) {
          const updated = { ...c, status: c.status === 'Active' ? 'Blocked' : 'Active' };
          saveCustomerToFirestore(updated).catch(() => {});
          return updated;
        }
        return c;
      })
    );
    showToast('Customer account status updated');
  }, [showToast]);

  // ================= COUPON OPERATIONS =================
  const addCoupon = useCallback(async (couponData) => {
    const newCoupon = {
      ...couponData,
      id: `c-${Date.now()}`,
      code: couponData.code.trim().toUpperCase(),
      usageCount: 0,
      status: couponData.status || 'Active',
    };
    setCoupons((prev) => [newCoupon, ...prev]);
    try {
      await saveCouponToFirestore(newCoupon);
    } catch (e) {
      console.warn('Firestore coupon write notice:', e);
    }
    showToast(`Coupon "${newCoupon.code}" created!`);
  }, [showToast]);

  const updateCoupon = useCallback(async (id, updatedFields) => {
    let updated = null;
    setCoupons((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          updated = { ...c, ...updatedFields };
          return updated;
        }
        return c;
      })
    );
    if (updated) {
      try {
        await saveCouponToFirestore(updated);
      } catch (e) {
        console.warn('Firestore coupon update notice:', e);
      }
    }
    showToast('Coupon updated!');
  }, [showToast]);

  const deleteCoupon = useCallback(async (id) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
    try {
      await deleteCouponFromFirestore(id);
    } catch (e) {
      console.warn('Firestore coupon delete notice:', e);
    }
    showToast('Coupon deleted', 'info');
  }, [showToast]);

  const toggleCouponStatus = useCallback((id) => {
    setCoupons((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const updated = { ...c, status: c.status === 'Active' ? 'Disabled' : 'Active' };
          saveCouponToFirestore(updated).catch(() => {});
          return updated;
        }
        return c;
      })
    );
  }, []);

  const validateCoupon = useCallback((code, orderTotal) => {
    if (!code) return { valid: false, message: 'Please enter a coupon code' };
    const cleanCode = code.trim().toUpperCase();
    const coupon = coupons.find((c) => c.code === cleanCode);

    if (!coupon) {
      return { valid: false, message: 'Invalid coupon code' };
    }
    if (coupon.status !== 'Active') {
      return { valid: false, message: 'This coupon is no longer active' };
    }
    if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
      return { valid: false, message: 'This coupon has expired' };
    }
    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      return { valid: false, message: 'Coupon usage limit has been reached' };
    }
    if (orderTotal < (coupon.minOrderValue || 0)) {
      return { valid: false, message: `Minimum cart value of ₹${coupon.minOrderValue} required for this coupon` };
    }

    let discountAmount = 0;
    if (coupon.discountType === 'percentage') {
      discountAmount = Math.round((orderTotal * coupon.discountValue) / 100);
      if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
        discountAmount = coupon.maxDiscount;
      }
    } else {
      discountAmount = Math.min(orderTotal, coupon.discountValue);
    }

    return {
      valid: true,
      coupon,
      discountAmount,
      message: `Coupon "${coupon.code}" applied! You saved ₹${discountAmount}`,
    };
  }, [coupons]);

  // ================= BANNER OPERATIONS (FIRESTORE) =================
  const addBanner = useCallback(async (bannerData) => {
    const nextId = banners.length > 0 ? Math.max(...banners.map((b) => Number(b.id) || 0)) + 1 : 1;
    const newBanner = {
      ...bannerData,
      id: nextId,
      displayOrder: bannerData.displayOrder || banners.length + 1,
      isActive: bannerData.isActive !== undefined ? bannerData.isActive : true,
    };
    setBanners((prev) => [...prev, newBanner]);
    try {
      await saveBannerToFirestore(newBanner);
    } catch (e) {
      console.warn('Firestore banner write notice:', e);
    }
    showToast('Banner added to homepage');
  }, [banners, showToast]);

  const updateBanner = useCallback(async (id, updatedFields) => {
    let updated = null;
    setBanners((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          updated = { ...b, ...updatedFields };
          return updated;
        }
        return b;
      })
    );
    if (updated) {
      try {
        await saveBannerToFirestore(updated);
      } catch (e) {
        console.warn('Firestore banner update notice:', e);
      }
    }
    showToast('Banner updated');
  }, [showToast]);

  const deleteBanner = useCallback(async (id) => {
    setBanners((prev) => prev.filter((b) => b.id !== id));
    try {
      await deleteBannerFromFirestore(id);
    } catch (e) {
      console.warn('Firestore banner delete notice:', e);
    }
    showToast('Banner removed', 'info');
  }, [showToast]);

  // ================= REVIEW OPERATIONS =================
  const updateReviewStatus = useCallback(async (id, status) => {
    let updated = null;
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          updated = { ...r, status };
          return updated;
        }
        return r;
      })
    );
    if (updated) {
      try {
        await saveReviewToFirestore(updated);
      } catch (e) {
        console.warn('Firestore review update notice:', e);
      }
    }
    showToast(`Review marked as ${status}`);
  }, [showToast]);

  const deleteReview = useCallback(async (id) => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
    try {
      await deleteReviewFromFirestore(id);
    } catch (e) {
      console.warn('Firestore review delete notice:', e);
    }
    showToast('Review deleted', 'info');
  }, [showToast]);

  const toggleFeaturedReview = useCallback((id) => {
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const updated = { ...r, isFeatured: !r.isFeatured };
          saveReviewToFirestore(updated).catch(() => {});
          return updated;
        }
        return r;
      })
    );
    showToast('Featured review updated');
  }, [showToast]);

  // ================= SETTINGS OPERATIONS =================
  const updateSettings = useCallback(async (newSettings) => {
    const merged = { ...settings, ...newSettings };
    setSettings(merged);
    try {
      await saveWebsiteSettingsToFirestore(merged);
    } catch (e) {
      console.warn('Firestore settings update notice:', e);
    }
    showToast('Website settings saved successfully!');
  }, [settings, showToast]);

  // ================= ADMIN USER & AUTH OPERATIONS (FIREBASE AUTH) =================
  const loginAdmin = useCallback(async (email, password, role = 'Super Admin') => {
    // 1. Attempt real Firebase Authentication
    try {
      const { user, adminData } = await loginAdminUser(email, password);
      setAdminAuth(adminData);
      localStorage.setItem('voylla_admin_auth', JSON.stringify(adminData));
      showToast(`Welcome back, ${adminData.name} (${adminData.role})!`);
      return { success: true, user, adminData };
    } catch (fireErr) {
      console.warn('Firebase Auth attempt:', fireErr.message);

      // If user provided demo password or local admin match
      const matched = adminUsers.find(
        (u) => u.email.toLowerCase() === email.toLowerCase()
      );
      if (matched && password === 'admin123') {
        setAdminAuth(matched);
        localStorage.setItem('voylla_admin_auth', JSON.stringify(matched));
        showToast(`Welcome back, ${matched.name} (${matched.role})!`);
        return { success: true, adminData: matched };
      }

      // If failed, rethrow the real Firebase error message so admin sees it clearly
      throw fireErr;
    }
  }, [adminUsers, showToast]);

  const logoutAdmin = useCallback(async () => {
    try {
      await logoutUser();
    } catch (e) {
      console.warn('Firebase signOut notice:', e);
    }
    setAdminAuth(null);
    localStorage.removeItem('voylla_admin_auth');
    showToast('Logged out securely', 'info');
  }, [showToast]);

  const updateAdminProfile = useCallback((fields) => {
    setAdminAuth((prev) => {
      const updated = { ...prev, ...fields };
      saveAdminUserToFirestore(updated).catch(() => {});
      return updated;
    });
    setAdminUsers((prev) =>
      prev.map((u) => (u.id === adminAuth?.id || u.uid === adminAuth?.uid ? { ...u, ...fields } : u))
    );
    showToast('Profile updated');
  }, [adminAuth, showToast]);

  const addAdminUser = useCallback(async (userData) => {
    const newUser = {
      ...userData,
      id: Date.now(),
      status: 'Active',
      lastLogin: 'Never',
    };
    setAdminUsers((prev) => [...prev, newUser]);
    try {
      await saveAdminUserToFirestore(newUser);
    } catch (e) {
      console.warn('Firestore admin user save notice:', e);
    }
    showToast(`Admin user "${newUser.name}" added`);
  }, [showToast]);

  const deleteAdminUser = useCallback((id) => {
    setAdminUsers((prev) => prev.filter((u) => u.id !== id && u.uid !== id));
    showToast('Admin user deleted', 'info');
  }, [showToast]);

  // ================= COMPUTED ANALYTICS & KPIS =================
  const analytics = useMemo(() => {
    const totalOrders = orders.length;
    const completedOrders = orders.filter((o) => o.orderStatus === 'Delivered').length;
    const pendingOrders = orders.filter(
      (o) => o.orderStatus === 'Pending' || o.orderStatus === 'Confirmed' || o.orderStatus === 'Processing'
    ).length;
    const cancelledOrders = orders.filter((o) => o.orderStatus === 'Cancelled').length;
    const returnedOrders = orders.filter((o) => o.orderStatus === 'Returned').length;

    const totalRevenue = orders
      .filter((o) => o.orderStatus !== 'Cancelled' && o.paymentStatus !== 'Refunded')
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

    const totalProducts = products.length;
    const lowStockProducts = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
    const outOfStockProducts = products.filter((p) => !p.stock || p.stock === 0).length;
    const totalCustomers = customers.length;
    const totalCategories = categories.length;

    const todaySales = orders
      .filter((o) => o.date && (o.date.includes('Today') || o.date.includes(new Date().getDate().toString())))
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

    const monthlyRevenue = Math.round(totalRevenue * 0.85);

    return {
      totalRevenue,
      totalOrders,
      totalProducts,
      totalCustomers,
      totalCategories,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      returnedOrders,
      lowStockProducts,
      outOfStockProducts,
      todaySales,
      monthlyRevenue,
    };
  }, [orders, products, customers, categories]);

  const value = {
    // State
    products,
    categories,
    orders,
    customers,
    coupons,
    banners,
    reviews,
    settings,
    adminUsers,
    adminAuth,
    inventoryLogs,
    analytics,
    analyticsEvents,
    adminToast,

    // Methods
    addProduct,
    updateProduct,
    deleteProduct,
    adjustStock,
    clearAllProducts,
    clearWebsiteAnalyticsInFirestore,

    addCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryStatus,

    addOrder,
    updateOrderStatus,
    updateOrderTracking,
    deleteOrder,

    toggleCustomerStatus,

    addCoupon,
    updateCoupon,
    deleteCoupon,
    toggleCouponStatus,
    validateCoupon,

    addBanner,
    updateBanner,
    deleteBanner,

    updateReviewStatus,
    deleteReview,
    toggleFeaturedReview,

    updateSettings,

    loginAdmin,
    logoutAdmin,
    updateAdminProfile,
    addAdminUser,
    deleteAdminUser,

    showToast,
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
};

export default AdminContext;
