
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { getCustomerOrders } from "../services/orderService";

interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  category?: string;
}

interface Order {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: string;
  status: string;
  createdAt?: {
    toDate: () => Date;
  };
}

export default function MyOrders() {
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getCustomerOrders();
      setOrders(result as Order[]);
    } catch (err: any) {
      setError(err.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const formatPrice = (price: number) =>
    `Rs. ${price.toLocaleString("en-LK")}`;

  const formatDate = (createdAt?: Order["createdAt"]) => {
    if (!createdAt) return "Date unavailable";

    return createdAt.toDate().toLocaleString("en-LK", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case "PENDING":
        return "#D97706";
      case "PROCESSING":
        return "#2563EB";
      case "SHIPPED":
        return "#7C3AED";
      case "DELIVERED":
        return "#16A34A";
      case "CANCELLED":
        return "#DC2626";
      default:
        return "#64748B";
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backButton}>← Back</Text>
        </Pressable>

        <Text style={styles.headerTitle}>My Orders</Text>

        <Pressable onPress={loadOrders}>
          <Text style={styles.refreshButton}>Refresh</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.message}>Loading your orders...</Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable style={styles.retryButton} onPress={loadOrders}>
            <Text style={styles.retryText}>Try Again</Text>
          </Pressable>
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyTitle}>No Orders Yet</Text>
          <Text style={styles.message}>
            Your placed orders will appear here.
          </Text>

          <Pressable
            style={styles.shopButton}
            onPress={() => router.replace("/homepage")}
          >
            <Text style={styles.shopButtonText}>Continue Shopping</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {orders.map((order) => (
            <View key={order.id} style={styles.orderCard}>
              <View style={styles.orderHeader}>
                <View>
                  <Text style={styles.orderLabel}>Order ID</Text>
                  <Text style={styles.orderId}>
                    #{order.id.slice(0, 10)}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    {
                      backgroundColor: getStatusColor(order.status) + "18",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      { color: getStatusColor(order.status) },
                    ]}
                  >
                    {order.status}
                  </Text>
                </View>
              </View>

              <Text style={styles.dateText}>
                {formatDate(order.createdAt)}
              </Text>

              <View style={styles.divider} />

              <Text style={styles.sectionTitle}>Ordered Products</Text>

              {order.items?.map((item, index) => (
                <View
                  key={`${item.productId}-${index}`}
                  style={styles.productRow}
                >
                  {item.imageUrl ? (
                    <Image
                      source={{ uri: item.imageUrl }}
                      style={styles.productImage}
                    />
                  ) : (
                    <View style={styles.imagePlaceholder}>
                      <Text>🎸</Text>
                    </View>
                  )}

                  <View style={styles.productInfo}>
                    <Text style={styles.productName}>{item.name}</Text>
                    <Text style={styles.productQuantity}>
                      Qty: {item.quantity}
                    </Text>
                    <Text style={styles.productPrice}>
                      {formatPrice(item.price * item.quantity)}
                    </Text>
                  </View>
                </View>
              ))}

              <View style={styles.divider} />

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Subtotal</Text>
                <Text style={styles.totalValue}>
                  {formatPrice(order.subtotal)}
                </Text>
              </View>

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Delivery Fee</Text>
                <Text style={styles.totalValue}>
                  {formatPrice(order.deliveryFee)}
                </Text>
              </View>

              <View style={styles.grandTotalRow}>
                <Text style={styles.grandTotalLabel}>Total</Text>
                <Text style={styles.grandTotalValue}>
                  {formatPrice(order.total)}
                </Text>
              </View>

              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>Payment Method</Text>
                <Text style={styles.paymentValue}>
                  Cash on Delivery
                </Text>
              </View>

              <View style={styles.addressContainer}>
                <Text style={styles.addressTitle}>Delivery Address</Text>
                <Text style={styles.addressText}>{order.address}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7FC",
  },
  header: {
    backgroundColor: "#14284D",
    paddingHorizontal: 18,
    paddingVertical: 18,
    paddingTop: 50,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  backButton: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
  },
  refreshButton: {
    color: "#A8D8FF",
    fontWeight: "600",
  },
  list: {
    padding: 16,
    paddingBottom: 35,
  },
  orderCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderLabel: {
    color: "#64748B",
    fontSize: 12,
  },
  orderId: {
    color: "#14284D",
    fontSize: 15,
    fontWeight: "bold",
    marginTop: 3,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  dateText: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 10,
  },
  divider: {
    height: 1,
    backgroundColor: "#E5EAF2",
    marginVertical: 14,
  },
  sectionTitle: {
    color: "#14284D",
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 12,
  },
  productRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  productImage: {
    width: 65,
    height: 65,
    borderRadius: 9,
    backgroundColor: "#F1F5F9",
  },
  imagePlaceholder: {
    width: 65,
    height: 65,
    borderRadius: 9,
    backgroundColor: "#E8EEF8",
    justifyContent: "center",
    alignItems: "center",
  },
  productInfo: {
    flex: 1,
    marginLeft: 12,
  },
  productName: {
    color: "#14284D",
    fontSize: 14,
    fontWeight: "600",
  },
  productQuantity: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 4,
  },
  productPrice: {
    color: "#2563EB",
    fontSize: 13,
    fontWeight: "bold",
    marginTop: 4,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  totalLabel: {
    color: "#64748B",
    fontSize: 13,
  },
  totalValue: {
    color: "#14284D",
    fontSize: 13,
    fontWeight: "600",
  },
  grandTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 5,
  },
  grandTotalLabel: {
    color: "#14284D",
    fontSize: 16,
    fontWeight: "bold",
  },
  grandTotalValue: {
    color: "#2563EB",
    fontSize: 17,
    fontWeight: "bold",
  },
  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
  },
  paymentLabel: {
    color: "#64748B",
    fontSize: 12,
  },
  paymentValue: {
    color: "#14284D",
    fontSize: 12,
    fontWeight: "600",
  },
  addressContainer: {
    backgroundColor: "#F4F7FC",
    padding: 12,
    borderRadius: 8,
    marginTop: 14,
  },
  addressTitle: {
    color: "#14284D",
    fontWeight: "bold",
    fontSize: 12,
    marginBottom: 5,
  },
  addressText: {
    color: "#64748B",
    fontSize: 12,
    lineHeight: 18,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  message: {
    color: "#64748B",
    marginTop: 10,
    textAlign: "center",
  },
  errorText: {
    color: "#DC2626",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#2563EB",
    padding: 12,
    borderRadius: 8,
    marginTop: 15,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  emptyIcon: {
    fontSize: 55,
  },
  emptyTitle: {
    color: "#14284D",
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 12,
  },
  shopButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  shopButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
});
