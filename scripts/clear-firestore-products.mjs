import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, collection, getDocs, writeBatch } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBUnl3Sv18RV5sCRf7tj1bZ1L3_CPqCsGQ",
  authDomain: "jewllery-17b5b.firebaseapp.com",
  projectId: "jewllery-17b5b",
  storageBucket: "jewllery-17b5b.firebasestorage.app",
  messagingSenderId: "866087727797",
  appId: "1:866087727797:web:32a9a92149c28f238004fc"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function clearProducts() {
  console.log('🔑 Authenticating as Super Admin...');
  await signInWithEmailAndPassword(auth, 'yashkalyani0727@gmail.com', 'APPLE@782k');
  console.log('✅ Authenticated successfully!');

  console.log('📦 Fetching all documents from "products" collection in Firestore...');
  const colRef = collection(db, 'products');
  const snapshot = await getDocs(colRef);
  console.log(`Found ${snapshot.docs.length} products in Firestore.`);

  if (snapshot.docs.length === 0) {
    console.log('No products to delete. Collection is already empty!');
    return;
  }

  console.log('🗑️ Deleting all products from Firestore...');
  // Firestore batches support up to 500 operations
  const docs = snapshot.docs;
  const chunkSize = 400;
  for (let i = 0; i < docs.length; i += chunkSize) {
    const batch = writeBatch(db);
    const chunk = docs.slice(i, i + chunkSize);
    chunk.forEach((docSnap) => {
      batch.delete(docSnap.ref);
    });
    await batch.commit();
    console.log(`Deleted chunk ${i + 1} to ${i + chunk.length}`);
  }

  console.log('🎉 Successfully deleted ALL products from Firestore!');
}

clearProducts()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Failed to clear products:', err);
    process.exit(1);
  });
