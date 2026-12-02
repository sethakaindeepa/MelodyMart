
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";

import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "../firebase/config.native";

export interface User {
  uid: string;
  name: string;
  email: string;
  role: "ADMIN" | "CUSTOMER";
}


export const registerUser = async (
  name: string,
  email: string,
  password: string
) => {
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  const firebaseUser = userCredential.user;

  
  await updateProfile(firebaseUser, {
    displayName: name.trim(),
  });

  
  const userData = {
    uid: firebaseUser.uid,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    role: "CUSTOMER",
    createdAt: serverTimestamp(),
  };

  await setDoc(
    doc(db, "users", firebaseUser.uid),
    userData
  );

  return userData;
};


export const loginUser = async (
  email: string,
  password: string
) => {
  const userCredential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  const firebaseUser = userCredential.user;

  
  const userDoc = await getDoc(
    doc(db, "users", firebaseUser.uid)
  );

  if (!userDoc.exists()) {
    await signOut(auth);
    throw new Error("User profile not found.");
  }

  const userData = userDoc.data();

  if (
    userData.role !== "ADMIN" &&
    userData.role !== "CUSTOMER"
  ) {
    await signOut(auth);
    throw new Error("Invalid user role.");
  }

  return {
    uid: firebaseUser.uid,
    name: userData.name,
    email: userData.email,
    role: userData.role as User["role"],
  };
};


export const logoutUser = async () => {
  await signOut(auth);
};
