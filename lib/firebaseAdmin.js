import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';

if (!getApps().length) {
  // If we have a service account JSON, we'd use credential.cert(serviceAccount)
  // But based on user prompt, they might be using env vars or default creds.
  // The prompt says "import { getApps, cert } from 'firebase-admin/app'; // Server" and "admin" in snippet.
  // The snippet provided:
  // import { db } from '../../../lib/firebase';
  // import { doc, setDoc } from 'firebase/firestore';
  // import admin from 'firebase-admin'; // Init if !getApps().length

  // This implies the server route might just use `admin` for something specific
  // or it relies on `lib/firebase` for DB?
  // Wait, `lib/firebase` exports client DB. Server routes can use client SDK for DB interaction
  // if they authenticate or if rules allow (or if they run in an environment that handles it).
  // But `firebase-admin` bypasses rules and is better for server routes.

  // I will follow the snippet pattern for `api/analyze/route.js`.
  // However, I need a place to init admin if I use it.

  try {
    // Check if we have credentials to initialize
    if (process.env.FIREBASE_PROJECT_ID) {
      admin.initializeApp({
        credential: admin.credential.cert({
            projectId: process.env.FIREBASE_PROJECT_ID,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: process.env.FIREBASE_PRIVATE_KEY ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n') : undefined,
        }),
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET
      });
    } else {
        console.warn("Firebase Admin skipped initialization: Missing FIREBASE_PROJECT_ID");
    }
  } catch (error) {
      console.error('Firebase admin initialization error', error.stack);
  }
}

// Export proxies that check for initialization or mocked if init failed
// This is to prevent build crashes when env vars are missing
let adminDb;
let adminStorage;

try {
  if (getApps().length) {
    adminDb = admin.firestore();
    adminStorage = admin.storage();
  } else {
     // Mock or null if not initialized, to let build pass.
     // But wait, if we export null, usage will crash.
     // We should only use these if init succeeded.
     // If init failed, it likely logged error.
     // For build time, maybe we don't need real DB connection unless pages are static and fetch data.
     // /top page is static by default in Next.js unless dynamic. It fetches data.

     // I'll return a mock if not initialized, so build doesn't crash on "export const".
     // But invoking them will crash if not careful.

     // However, the error "The default Firebase app does not exist" happens when calling admin.firestore().
     // So wrapping them is correct.

     // Better approach: Lazy initialization or check before access.
     // But `export const adminDb = ...` runs at module level.
  }
} catch (e) {
    console.error("Error creating admin services", e);
}

// If we failed to init (e.g. bad keys), we should probably not crash the build unless it's critical.
// But /top page needs it.
// I will export a Proxy that initializes on demand or throws a clear error.
const dbProxy = new Proxy({}, {
    get: function(target, prop) {
        if (!getApps().length) throw new Error("Firebase Admin not initialized");
        return admin.firestore()[prop];
    }
});
// Actually, `admin.firestore()` returns the service.

// Let's just try to re-export safely.
if (getApps().length) {
    adminDb = admin.firestore();
    adminStorage = admin.storage();
}

export { adminDb, adminStorage };
export default admin;
