import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBhpmVbLplatEyxFbR5NXjo788fckAr4hs",
  authDomain: "cleansweep-ai-c15og.firebaseapp.com",
  projectId: "cleansweep-ai-c15og",
  storageBucket: "cleansweep-ai-c15og.firebasestorage.app",
  messagingSenderId: "854196354708",
  appId: "1:854196354708:web:476e45e843723c13cbbe81"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export default app;