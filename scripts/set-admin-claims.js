/**
 * Firebase Admin Custom Claims Provisioning Script
 * 
 * Usage:
 * 1. Download your Firebase service account private key from:
 *    Firebase Console -> Project Settings -> Service accounts -> Generate new private key
 * 2. Save it as "serviceAccountKey.json" in this directory or set GOOGLE_APPLICATION_CREDENTIALS
 * 3. Run: node scripts/set-admin-claims.js
 */

const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

const ADMIN_EMAIL = 'yashkalyani0727@gmail.com';
const ADMIN_UID = 'otjzFBr5tZbjYrfyo3tcCJSFA2F62'; // UID from Firebase Console Authentication tab

const serviceAccountPath = path.join(__dirname, 'serviceAccountKey.json');

if (fs.existsSync(serviceAccountPath)) {
  const serviceAccount = require(serviceAccountPath);
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: 'jewllery-17b5b',
  });
} else {
  console.log('No serviceAccountKey.json found. Initializing with default application credentials...');
  admin.initializeApp({
    projectId: 'jewllery-17b5b',
  });
}

async function assignAdminClaim(targetUid, email) {
  try {
    console.log(`Setting custom claims { admin: true, role: 'Super Admin' } for UID: ${targetUid} (${email})...`);
    
    // Assign custom claims securely on the server
    await admin.auth().setCustomUserClaims(targetUid, {
      admin: true,
      role: 'Super Admin',
      assignedAt: new Date().toISOString(),
    });

    // Also update/upsert the adminUsers document in Cloud Firestore
    const db = admin.firestore();
    await db.collection('adminUsers').doc(targetUid).set({
      uid: targetUid,
      email: email,
      role: 'Super Admin',
      name: 'Yash Kalyani',
      status: 'Active',
      permissions: ['all'],
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });

    // Verify assigned claims
    const user = await admin.auth().getUser(targetUid);
    console.log('✅ Successfully assigned claims!');
    console.log('User Claims:', user.customClaims);
    console.log('\nNote: User must refresh their ID token (e.g., re-login or call getIdToken(true)) to see the claims.');
  } catch (error) {
    console.error('❌ Error assigning admin claims:', error);
  }
}

// Execute
assignAdminClaim(ADMIN_UID, ADMIN_EMAIL);
