import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, getFirestore, setLogLevel, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

let firestoreDb;
try {
  // Use experimentalForceLongPolling to avoid 10s streaming timeout behind iframe/cloud proxies
  firestoreDb = initializeFirestore(app, {
    experimentalForceLongPolling: true,
  }, firebaseConfig.firestoreDatabaseId);
} catch {
  firestoreDb = getFirestore(app, firebaseConfig.firestoreDatabaseId);
}

// Silence benign transient network retry logs
try {
  setLogLevel('error');
} catch {
  // Ignore in environments where setLogLevel cannot be configured
}

// Validate connection per firebase-skill instructions
if (typeof window !== 'undefined') {
  getDocFromServer(doc(firestoreDb, 'test', 'connection')).catch((error) => {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore client operates in offline mode.');
    }
  });
}

export const db = firestoreDb;
export const auth = getAuth(app);

