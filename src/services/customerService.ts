
import {
  collection,
  getDocs,
  query,
  where,
  Timestamp,
} from "firebase/firestore";

import { db } from "../firebase/config.native";

export interface Customer {
  uid: string;
  name: string;
  email: string;
  role: "CUSTOMER";
  createdAt?: Timestamp | string | Date;
}


const getDateMillis = (value?: Timestamp | string | Date): number => {
  if (!value) return 0;

  if (value instanceof Timestamp) {
    return value.toMillis();
  }

  if (value instanceof Date) {
    return value.getTime();
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
};

export const getCustomers = async (): Promise<Customer[]> => {
  try {
    const customersQuery = query(
      collection(db, "users"),
      where("role", "==", "CUSTOMER")
    );

    const snapshot = await getDocs(customersQuery);

    const customers: Customer[] = snapshot.docs.map((item) => {
      const data = item.data();

      return {
        uid: item.id,
        name: data.name || "Unknown Customer",
        email: data.email || "No email",
        role: "CUSTOMER",
        createdAt: data.createdAt,
      };
    });

    
    customers.sort(
      (a, b) =>
        getDateMillis(b.createdAt) - getDateMillis(a.createdAt)
    );

    return customers;
  } catch (error) {
    console.error("Get customers error:", error);
    throw error;
  }
};
