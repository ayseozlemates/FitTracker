import {
  initializeApp,
  getApp,
  getApps,
} from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from
  '@react-native-async-storage/async-storage';

const firebaseConfig = {
   apiKey: "AIzaSyBAplTrfhX-HwFSOkB0_bxyMs6n6ozDcj4",
  authDomain: "fittrack-99c72.firebaseapp.com",
  projectId: "fittrack-99c72",
  storageBucket: "fittrack-99c72.firebasestorage.app",
  messagingSenderId: "421998113040",
  appId: "1:421998113040:web:83e3dd98dd2651a5adf595"
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

let auth;
try {
  auth = initializeAuth(app, {
    persistence:
      getReactNativePersistence(AsyncStorage),
  });
} catch (error) {
  if (error.code === 'auth/already-initialized') {
    auth = getAuth(app);
  } else {
    throw error;
  }
}

const db = getFirestore(app);
export { auth, db };