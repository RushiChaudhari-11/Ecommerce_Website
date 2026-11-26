import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "AIzaSyBUnl3Sv18RV5sCRf7tj1bZ1L3_CPqCsGQ",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "jewllery-17b5b.firebaseapp.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "jewllery-17b5b",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "jewllery-17b5b.firebasestorage.app",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "866087727797",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "1:866087727797:web:32a9a92149c28f238004fc"
};

// Singleton initialization
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
