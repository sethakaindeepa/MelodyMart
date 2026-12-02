
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCJqxPIx_N7svjqNHtO_fxrZF-TuOTGRfU",
  authDomain: "melodymart-4da3f.firebaseapp.com",
  projectId: "melodymart-4da3f",
  storageBucket: "melodymart-4da3f.firebasestorage.app",
  messagingSenderId: "1090078883353",
  appId: "1:1090078883353:web:49a4d982045ac1d5c6b488"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
