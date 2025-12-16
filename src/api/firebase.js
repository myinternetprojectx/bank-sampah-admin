// ===============================
// Firebase Initialization
// ===============================

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported } from "firebase/analytics";

// Your Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyAzFfdipLZcw12uKUEOomPDYw0EIYT6WK0",
  authDomain: "bank-sampah-300de.firebaseapp.com",
  projectId: "bank-sampah-300de",
  storageBucket: "bank-sampah-300de.firebasestorage.app",
  messagingSenderId: "173100501808",
  appId: "1:173100501808:web:a024bcd8f26c0c41b8d6f5",
  measurementId: "G-KW8QR8TLYH",
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firebase Services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

// Analytics (optional & browser-only safe check)
let analytics = null;
isSupported().then((yes) => {
  if (yes) analytics = getAnalytics(app);
});

export { analytics };
