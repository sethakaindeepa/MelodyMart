
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/config.native";

export interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalCustomers: number;
  totalRevenue: number;
}

export const getDashboardStats = async (): Promise<DashboardStats> => {
  const [productsSnapshot, ordersSnapshot, usersSnapshot] =
    await Promise.all([
      getDocs(collection(db, "products")),
      getDocs(collection(db, "orders")),
      getDocs(collection(db, "users")),
    ]);

  const totalProducts = productsSnapshot.size;

  const totalCustomers = usersSnapshot.docs.filter(
    (document) => document.data().role === "CUSTOMER"
  ).length;

  const orders = ordersSnapshot.docs.map((document) => document.data());

  const totalOrders = orders.length;

  
  const totalRevenue = orders
    .filter((order) => order.status === "DELIVERED")
    .reduce(
      (total, order) => total + Number(order.total || 0),
      0
    );

  return {
    totalProducts,
    totalOrders,
    totalCustomers,
    totalRevenue,
  };
};
