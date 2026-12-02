
import { initializeApp } from "firebase/app";
import { initializeAuth } from "firebase/auth";
// @ts-expect-error React Native export may be missing from Firebase's TypeScript declarations.
import { getReactNativePersistence } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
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

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);
export const storage = getStorage(app);
