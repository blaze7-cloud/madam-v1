/**
 * Madam Cycle — Firebase Client Initialization
 */
import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, connectAuthEmulator, type Auth } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator, type Firestore } from "firebase/firestore";
import { getStorage, connectStorageEmulator, type FirebaseStorage } from "firebase/storage";
import config from "../../../firebase-applet-config.json";

const firebaseConfig = {
  apiKey: config.apiKey,
  authDomain: config.authDomain,
  projectId: config.projectId,
  storageBucket: config.storageBucket,
  messagingSenderId: config.messagingSenderId,
  appId: config.appId,
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (!app) {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  }
  return app;
}

export function getFirebaseAuth(): Auth {
  if (!auth) {
    const firebaseApp = getFirebaseApp();
    auth = getAuth(firebaseApp);
    
    // Connect to local emulators in development if configured
    if (typeof window !== "undefined" && import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true" && import.meta.env.DEV) {
      try {
        connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
      } catch {
        // Emulator already connected or ignored
      }
    }
  }
  return auth;
}

export function getFirebaseDb(): Firestore {
  if (!db) {
    const firebaseApp = getFirebaseApp();
    const configuredDbId = config.firestoreDatabaseId || import.meta.env.VITE_FIRESTORE_DATABASE_ID;
    const databaseId = configuredDbId && configuredDbId !== "(default)"
      ? configuredDbId
      : undefined;
    db = databaseId ? getFirestore(firebaseApp, databaseId) : getFirestore(firebaseApp);

    if (typeof window !== "undefined" && import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true" && import.meta.env.DEV) {
      try {
        connectFirestoreEmulator(db, "localhost", 8080);
      } catch {
        // Emulator already connected or ignored
      }
    }
  }
  return db;
}

export function getFirebaseStorage(): FirebaseStorage {
  if (!storage) {
    const firebaseApp = getFirebaseApp();
    storage = getStorage(firebaseApp);

    if (typeof window !== "undefined" && import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true" && import.meta.env.DEV) {
      try {
        connectStorageEmulator(storage, "localhost", 9199);
      } catch {
        // Emulator already connected or ignored
      }
    }
  }
  return storage;
}

export const isFirebaseConfigured = Boolean(config.apiKey && config.projectId);
export const firebaseProjectInfo = {
  projectId: config.projectId,
  databaseId: config.firestoreDatabaseId || "(default)",
  authDomain: config.authDomain,
};
