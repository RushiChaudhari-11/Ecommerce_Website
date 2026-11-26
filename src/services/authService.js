import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

const SUPER_ADMIN_EMAIL = 'yashkalyani0727@gmail.com';

/**
 * Check whether a user has administrative privileges.
 * Supports:
 * 1. Firebase Custom Claim (admin: true)
 * 2. Firestore `adminUsers` document
 * 3. Designated Super Admin email (yashkalyani0727@gmail.com)
 */
export const verifyAdminRole = async (user) => {
  if (!user) return { isAdmin: false, adminData: null };

  // 1. Check custom claims
  try {
    const idTokenResult = await user.getIdTokenResult(true);
    if (idTokenResult.claims && idTokenResult.claims.admin) {
      return {
        isAdmin: true,
        adminData: {
          uid: user.uid,
          email: user.email,
          name: user.displayName || 'Administrator',
          role: idTokenResult.claims.role || 'Super Admin',
          permissions: ['all'],
        },
      };
    }
  } catch (err) {
    console.warn('Could not read token claims:', err);
  }

  // 2. Check Firestore `adminUsers` collection
  try {
    const adminDocRef = doc(db, 'adminUsers', user.uid);
    const adminDoc = await getDoc(adminDocRef);

    if (adminDoc.exists()) {
      const data = adminDoc.data();
      if (data.status === 'Active' || data.role) {
        return {
          isAdmin: true,
          adminData: {
            uid: user.uid,
            email: user.email,
            name: data.name || user.displayName || 'Administrator',
            role: data.role || 'Super Admin',
            permissions: data.permissions || ['all'],
            avatar: data.avatar || '👑',
          },
        };
      }
    }
  } catch (err) {
    console.warn('Error fetching admin doc:', err);
  }

  // 3. Fallback: Designated Super Admin Account
  if (user.email && user.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
    const defaultSuperAdmin = {
      uid: user.uid,
      email: user.email,
      name: user.displayName || 'Yash Kalyani',
      role: 'Super Admin',
      status: 'Active',
      permissions: ['all'],
      avatar: '👑',
      lastLogin: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    };

    // Auto-seed admin user document in Firestore
    try {
      await setDoc(doc(db, 'adminUsers', user.uid), defaultSuperAdmin, { merge: true });
    } catch (e) {
      console.warn('Auto-seed admin doc error (will proceed with in-memory admin):', e);
    }

    return {
      isAdmin: true,
      adminData: defaultSuperAdmin,
    };
  }

  return { isAdmin: false, adminData: null };
};

/**
 * Sign in as an administrator
 */
export const loginAdminUser = async (email, password) => {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  const { isAdmin, adminData } = await verifyAdminRole(credential.user);

  if (!isAdmin) {
    await signOut(auth);
    throw new Error('Access denied. This account does not possess administrator credentials.');
  }

  return { user: credential.user, adminData };
};

/**
 * Customer Sign In
 */
export const loginCustomer = async (email, password) => {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  // Record customer last login in Cloud Firestore
  try {
    const userDocRef = doc(db, 'customers', credential.user.uid);
    await setDoc(userDocRef, {
      uid: credential.user.uid,
      email: credential.user.email,
      name: credential.user.displayName || credential.user.email.split('@')[0],
      lastLogin: serverTimestamp(),
      status: 'Active',
    }, { merge: true });
  } catch (err) {
    console.warn('Customer lastLogin update notice:', err);
  }
  return credential.user;
};

/**
 * Customer Registration
 */
export const registerCustomer = async (email, password, displayName, phone = '') => {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const user = credential.user;

  if (displayName) {
    await updateProfile(user, { displayName });
  }

  // Create customer profile in Firestore
  const customerProfile = {
    uid: user.uid,
    name: displayName || email.split('@')[0],
    email: user.email,
    phone: phone || '',
    totalOrders: 0,
    totalSpent: 0,
    tier: 'Bronze Privilege',
    city: 'Mumbai',
    state: 'Maharashtra',
    status: 'Active',
    createdAt: serverTimestamp(),
    lastLogin: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'customers', user.uid), customerProfile, { merge: true });
  } catch (err) {
    console.warn('Could not write customer profile to Firestore:', err);
  }

  return user;
};

/**
 * Password Reset
 */
export const resetPassword = async (email) => {
  return sendPasswordResetEmail(auth, email.trim());
};

/**
 * Sign Out
 */
export const logoutUser = async () => {
  return signOut(auth);
};

/**
 * Auth State Change Listener
 */
export const onAuthStateChange = (callback) => {
  return onAuthStateChanged(auth, callback);
};
