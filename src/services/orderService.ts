
import {
  addDoc,
  collection,
  serverTimestamp,
  getDocs,
  query,
  where,
  orderBy,
  doc,
  updateDoc,
  getDoc,
} from "firebase/firestore";

import { auth, db } from "../firebase/config.native";
import { supabase } from "../supabase/config";
import type { CartItem } from "../context/CartContext";

export type OrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

interface CreateOrderData {
  customerName: string;
  phone: string;
  address: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}

export const createOrder = async (orderData: CreateOrderData) => {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("Please log in before placing an order.");
  }

  if (orderData.items.length === 0) {
    throw new Error("Your cart is empty.");
  }

  const order = {
    customerId: currentUser.uid,
    customerName: orderData.customerName.trim(),
    customerEmail: currentUser.email || "",
    phone: orderData.phone.trim(),
    address: orderData.address.trim(),

    items: orderData.items.map((item) => ({
      productId: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      imageUrl: item.imageUrl || "",
      category: item.category,
    })),

    subtotal: orderData.subtotal,
    deliveryFee: orderData.deliveryFee,
    total: orderData.total,

    paymentMethod: "CASH_ON_DELIVERY",
    status: "PENDING",

    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const orderRef = await addDoc(
    collection(db, "orders"),
    order
  );

  return orderRef.id;
};


export const getCustomerOrders = async () => {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("Please log in to view your orders.");
  }

  const ordersQuery = query(
    collection(db, "orders"),
    where("customerId", "==", currentUser.uid),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(ordersQuery);

  return snapshot.docs.map((document) => ({
    id: document.id,
    ...document.data(),
  }));
};


export const getAllOrders = async () => {
  const ordersQuery = query(
    collection(db, "orders"),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(ordersQuery);

  return snapshot.docs.map((document) => ({
    id: document.id,
    ...document.data(),
  }));
};



export const updateOrderStatus = async (
  orderId: string,
  status: OrderStatus
) => {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("Please log in before updating an order.");
  }

  const orderRef = doc(db, "orders", orderId);

  
  const orderSnapshot = await getDoc(orderRef);

  if (!orderSnapshot.exists()) {
    throw new Error("Order not found.");
  }

 
  if (orderSnapshot.data().status === status) {
    return {
      notificationSent: false,
      skipped: true,
    };
  }

  
  await updateDoc(orderRef, {
    status,
    updatedAt: serverTimestamp(),
  });

  
  try {
    const firebaseToken = await currentUser.getIdToken();

    const { data, error } = await supabase.functions.invoke(
      "send-order-notification",
      {
        body: {
          orderId,
          status,
        },
        headers: {
          "x-firebase-token": firebaseToken,
        },
      }
    );

    if (error) {
      console.warn("Notification failed:", error.message);

      return {
        notificationSent: false,
        notificationError: error.message,
      };
    }

    return {
      notificationSent: data?.notificationSent ?? false,
    };
  } catch (error) {
    console.warn("Notification error:", error);

    return {
      notificationSent: false,
    };
  }
};
