import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
  Timestamp,
} from "firebase/firestore";

import { db } from "../firebase/config.native";
import type { Product } from "../components/HomePage";

// Firestore product includes the same fields as the app's Product type.
export type FirebaseProduct = Product & {
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

const productsCollection = collection(db, "products");

// GET ALL PRODUCTS
export const getProducts = async (): Promise<FirebaseProduct[]> => {
  const productsQuery = query(
    productsCollection,
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(productsQuery);

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  })) as FirebaseProduct[];
};

// GET ONE PRODUCT
export const getProductById = async (
  id: string
): Promise<FirebaseProduct | null> => {
  const productRef = doc(db, "products", id);
  const snapshot = await getDoc(productRef);

  if (!snapshot.exists()) {
    return null;
  }

  return {
    id: snapshot.id,
    ...snapshot.data(),
  } as FirebaseProduct;
};

// CREATE PRODUCT
export const createProduct = async (
  product: Omit<Product, "id">
): Promise<FirebaseProduct> => {
  const documentReference = await addDoc(productsCollection, {
    ...product,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return {
    id: documentReference.id,
    ...product,
  };
};

// UPDATE PRODUCT
export const updateProduct = async (
  id: string,
  product: Partial<Omit<Product, "id">>
): Promise<void> => {
  const productRef = doc(db, "products", id);

  await updateDoc(productRef, {
    ...product,
    updatedAt: serverTimestamp(),
  });
};

// DELETE PRODUCT
export const deleteProduct = async (id: string): Promise<void> => {
  const productRef = doc(db, "products", id);
  await deleteDoc(productRef);
};