import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { 
  initializeFirestore, 
  getFirestore, 
  setLogLevel, 
  doc, 
  getDocFromServer,
  persistentLocalCache,
  persistentMultipleTabManager
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

let firestoreDb;
try {
  // Use persistentLocalCache and auto-detect long-polling to eliminate HTTP socket starvation
  firestoreDb = initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager()
    }),
    experimentalAutoDetectLongPolling: true,
  }, firebaseConfig.firestoreDatabaseId);
} catch {
  try {
    firestoreDb = initializeFirestore(app, {
      experimentalAutoDetectLongPolling: true,
    }, firebaseConfig.firestoreDatabaseId);
  } catch {
    firestoreDb = getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

// Silence benign transient network retry logs
try {
  setLogLevel('error');
} catch {
  // Ignore in environments where setLogLevel cannot be configured
}

// Non-blocking connection check
if (typeof window !== 'undefined') {
  setTimeout(() => {
    getDocFromServer(doc(firestoreDb, 'test', 'connection')).catch(() => {
      // Benign check - keep operating smoothly in cache mode
    });
  }, 100);
}

export const db = firestoreDb;
export const auth = getAuth(app);

