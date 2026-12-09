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


export type FirebaseProduct = Product & {
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

const productsCollection = collection(db, "products");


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


export const deleteProduct = async (id: string): Promise<void> => {
  const productRef = doc(db, "products", id);
  await deleteDoc(productRef);
};