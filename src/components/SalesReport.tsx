import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  Alert,
} from "react-native";

import { getAllOrders } from "../services/orderService";

interface ReportOrder {
  id: string;
  customerName?: string;
  total?: number;
  status?: string;
  createdAt?: any;
  items?: {
    quantity?: number;
  }[];
}

export default function SalesReport() {
  const [orders, setOrders] = useState<ReportOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      const result = await getAllOrders();
      setOrders(result as ReportOrder[]);
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.message || "Unable to load sales report."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const report = useMemo(() => {
    const deliveredOrders = orders.filter(
      (order) => order.status === "DELIVERED"
    );

    const pendingOrders = orders.filter(
      (order) => order.status === "PENDING"
    );

    const cancelledOrders = orders.filter(
      (order) => order.status === "CANCELLED"
    );

    const totalRevenue = deliveredOrders.reduce(
      (total, order) => total + Number(order.total || 0),
      0
    );

    const productsSold = deliveredOrders.reduce(
      (total, order) =>
        total +
        (order.items || []).reduce(
          (quantity, item) =>
            quantity + Number(item.quantity || 0),
          0
        ),
      0
    );

    return {
      totalOrders: orders.length,
      deliveredOrders: deliveredOrders.length,
      pendingOrders: pendingOrders.length,
      cancelledOrders: cancelledOrders.length,
      totalRevenue,
      productsSold,
    };
  }, [orders]);

  const formatPrice = (price: number) => {
    return `Rs. ${price.toLocaleString("en-LK")}`;
  };

  const formatDate = (value: any) => {
    if (!value) return "Date unavailable";

    const date =
      typeof value.toDate === "function"
        ? value.toDate()
        : new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleDateString("en-LK");
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  const StatCard = ({
    title,
    value,
    color,
  }: {
    title: string;
    value: string | number;
    color: string;
  }) => (
    <View style={styles.statCard}>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2376C9" />
        <Text style={styles.loadingText}>Loading sales report...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />
      }
    >
      <Text style={styles.heading}>Sales Report</Text>
      <Text style={styles.subtitle}>
        Overview of MelodyMart sales and orders
      </Text>

     
      <View style={styles.revenueCard}>
        <Text style={styles.revenueLabel}>Total Revenue</Text>
        <Text style={styles.revenueValue}>
          {formatPrice(report.totalRevenue)}
        </Text>
        <Text style={styles.revenueNote}>
          Based on delivered orders
        </Text>
      </View>

     
      <View style={styles.statsGrid}>
        <StatCard
          title="Total Orders"
          value={report.totalOrders}
          color="#2376C9"
        />

        <StatCard
          title="Delivered"
          value={report.deliveredOrders}
          color="#159B82"
        />

        <StatCard
          title="Pending"
          value={report.pendingOrders}
          color="#D99018"
        />

        <StatCard
          title="Cancelled"
          value={report.cancelledOrders}
          color="#D94B4B"
        />

        <StatCard
          title="Products Sold"
          value={report.productsSold}
          color="#8056C7"
        />
      </View>

      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Orders</Text>

        {orders.length === 0 ? (
          <Text style={styles.emptyText}>
            No orders available yet.
          </Text>
        ) : (
          orders.slice(0, 5).map((order) => (
            <View key={order.id} style={styles.orderCard}>
              <View style={styles.orderInfo}>
                <Text style={styles.customerName}>
                  {order.customerName || "Customer"}
                </Text>

                <Text style={styles.orderDate}>
                  {formatDate(order.createdAt)}
                </Text>
              </View>

              <View style={styles.orderRight}>
                <Text style={styles.orderTotal}>
                  {formatPrice(Number(order.total || 0))}
                </Text>

                <Text style={styles.orderStatus}>
                  {order.status || "UNKNOWN"}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F8FC",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F4F8FC",
  },
  loadingText: {
    marginTop: 12,
    color: "#64748B",
  },
  heading: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#164A7B",
  },
  subtitle: {
    fontSize: 14,
    color: "#718096",
    marginTop: 5,
    marginBottom: 22,
  },
  revenueCard: {
    backgroundColor: "#2376C9",
    padding: 22,
    borderRadius: 16,
    marginBottom: 20,
  },
  revenueLabel: {
    color: "#EAF5FF",
    fontSize: 15,
  },
  revenueValue: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 10,
  },
  revenueNote: {
    color: "#DCEEFF",
    fontSize: 12,
    marginTop: 8,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  statCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5EDF5",
  },
  statTitle: {
    fontSize: 13,
    color: "#718096",
  },
  statValue: {
    fontSize: 23,
    fontWeight: "bold",
    marginTop: 9,
  },
  section: {
    marginTop: 28,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#164A7B",
    marginBottom: 14,
  },
  orderCard: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5EDF5",
  },
  orderInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#263445",
  },
  orderDate: {
    fontSize: 12,
    color: "#8795A5",
    marginTop: 5,
  },
  orderRight: {
    alignItems: "flex-end",
  },
  orderTotal: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#164A7B",
  },
  orderStatus: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 5,
  },
  emptyText: {
    color: "#718096",
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 12,
  },
});