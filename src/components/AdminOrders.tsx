
import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Modal,
} from "react-native";

import {
  getAllOrders,
  updateOrderStatus,
  OrderStatus,
} from "../services/orderService";

interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  category?: string;
}

interface AdminOrder {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  address: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: string;
  status: OrderStatus;
  createdAt?: any;
}

const STATUSES: OrderStatus[] = [
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export default function AdminOrders() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    try {
      const result = await getAllOrders();
      setOrders(result as AdminOrder[]);
    } catch (error: any) {
      console.log("Load orders error:", error);
      Alert.alert(
        "Error",
        error.message || "Unable to load orders."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

 const handleStatusUpdate = (orderId: string) => {
  setSelectedOrderId(orderId);
};

const handleSelectStatus = async (status: OrderStatus) => {
  if (!selectedOrderId) return;

  try {
    await updateOrderStatus(selectedOrderId, status);

    setOrders((previous) =>
      previous.map((order) =>
        order.id === selectedOrderId
          ? { ...order, status }
          : order
      )
    );

    setSelectedOrderId(null);

    Alert.alert(
      "Success",
      `Order status updated to ${status}.`
    );
  } catch (error: any) {
    setSelectedOrderId(null);

    Alert.alert(
      "Update Failed",
      error.message || "Unable to update order status."
    );
  }
};


  const formatPrice = (price: number) =>
    `Rs. ${Number(price || 0).toLocaleString("en-LK")}`;

  const formatDate = (createdAt: any) => {
    if (!createdAt) return "Date unavailable";

    const date = createdAt?.toDate
      ? createdAt.toDate()
      : new Date(createdAt);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleString();
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.customerName?.toLowerCase().includes(search.toLowerCase()) ||
      order.customerEmail?.toLowerCase().includes(search.toLowerCase()) ||
      order.id.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      selectedStatus === "ALL" ||
      order.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case "PENDING":
        return "#E69A32";
      case "PROCESSING":
        return "#2376C9";
      case "SHIPPED":
        return "#9564C7";
      case "DELIVERED":
        return "#159B82";
      case "CANCELLED":
        return "#D9534F";
      default:
        return "#8295A8";
    }
  };

  const countStatus = (status: string) =>
    status === "ALL"
      ? orders.length
      : orders.filter((order) => order.status === status).length;

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2376C9" />
        <Text style={styles.loadingText}>Loading customer orders...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
        }
      >
        <Text style={styles.heading}>Order Management</Text>
        <Text style={styles.subtitle}>
          View and manage customer orders
        </Text>

        
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{orders.length}</Text>
            <Text style={styles.statLabel}>Total Orders</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {countStatus("PENDING")}
            </Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {countStatus("PROCESSING")}
            </Text>
            <Text style={styles.statLabel}>Processing</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {countStatus("DELIVERED")}
            </Text>
            <Text style={styles.statLabel}>Delivered</Text>
          </View>
        </View>

        
        <TextInput
          style={styles.searchInput}
          placeholder="Search by order ID or customer..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor="#8295A8"
        />

        
        <Text style={styles.sectionTitle}>Filter Orders</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          {["ALL", ...STATUSES].map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterButton,
                selectedStatus === status && styles.activeFilter,
              ]}
              onPress={() => setSelectedStatus(status)}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedStatus === status && styles.activeFilterText,
                ]}
              >
                {status}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        
        <Text style={styles.sectionTitle}>
          Customer Orders ({filteredOrders.length})
        </Text>

        {filteredOrders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>No Orders Found</Text>
            <Text style={styles.emptyText}>
              There are no orders matching your search.
            </Text>
          </View>
        ) : (
          filteredOrders.map((order) => (
            <View style={styles.orderCard} key={order.id}>
              <View style={styles.orderHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.orderId}>
                    Order #{order.id.slice(0, 8)}
                  </Text>
                  <Text style={styles.orderDate}>
                    {formatDate(order.createdAt)}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(order.status) },
                  ]}
                >
                  <Text style={styles.statusText}>
                    {order.status}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              <Text style={styles.detailTitle}>Customer Details</Text>
              <Text style={styles.detailText}>
                Name: {order.customerName}
              </Text>
              <Text style={styles.detailText}>
                Email: {order.customerEmail}
              </Text>
              <Text style={styles.detailText}>
                Phone: {order.phone}
              </Text>
              <Text style={styles.detailText}>
                Address: {order.address}
              </Text>

              <View style={styles.divider} />

              <Text style={styles.detailTitle}>Ordered Products</Text>

              {(order.items || []).map((item, index) => (
                <View style={styles.productRow} key={`${item.productId}-${index}`}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.productName}>
                      {item.name}
                    </Text>
                    <Text style={styles.productQuantity}>
                      Quantity: {item.quantity}
                    </Text>
                  </View>

                  <Text style={styles.productPrice}>
                    {formatPrice(item.price * item.quantity)}
                  </Text>
                </View>
              ))}

              <View style={styles.divider} />

              <View style={styles.totalRow}>
                <Text style={styles.detailText}>Subtotal</Text>
                <Text style={styles.detailText}>
                  {formatPrice(order.subtotal)}
                </Text>
              </View>

              <View style={styles.totalRow}>
                <Text style={styles.detailText}>Delivery Fee</Text>
                <Text style={styles.detailText}>
                  {formatPrice(order.deliveryFee)}
                </Text>
              </View>

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total Amount</Text>
                <Text style={styles.totalAmount}>
                  {formatPrice(order.total)}
                </Text>
              </View>

              <Text style={styles.paymentText}>
                Payment: {order.paymentMethod}
              </Text>

              <TouchableOpacity
                style={styles.updateButton}
                onPress={() => handleStatusUpdate(order.id)}
              >
                <Text style={styles.updateButtonText}>
                  Update Order Status
                </Text>
              </TouchableOpacity>
            </View>
          ))
        )}
           </ScrollView>

      
      <Modal
        visible={selectedOrderId !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedOrderId(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              Update Order Status
            </Text>

            <Text style={styles.modalSubtitle}>
              Select the new order status.
            </Text>

            {STATUSES.map((status) => (
              <TouchableOpacity
                key={status}
                style={[
                  styles.statusOption,
                  { borderLeftColor: getStatusColor(status) },
                ]}
                onPress={() => handleSelectStatus(status)}
              >
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: getStatusColor(status) },
                  ]}
                />

                <Text style={styles.statusOptionText}>
                  {status}
                </Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setSelectedOrderId(null)}
            >
              <Text style={styles.cancelButtonText}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
}
 

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EAF5FF",
  },
  content: {
    padding: 20,
    paddingTop: 55,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#EAF5FF",
  },
  loadingText: {
    marginTop: 12,
    color: "#8295A8",
  },
  heading: {
    fontSize: 25,
    fontWeight: "800",
    color: "#164A7B",
  },
  subtitle: {
    color: "#8295A8",
    marginTop: 6,
    marginBottom: 22,
  },
  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 22,
  },
  statCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 16,
    elevation: 2,
  },
  statNumber: {
    fontSize: 23,
    fontWeight: "800",
    color: "#2376C9",
  },
  statLabel: {
    color: "#8295A8",
    marginTop: 5,
    fontSize: 12,
  },
  searchInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    padding: 15,
    fontSize: 14,
    marginBottom: 22,
    color: "#173B5E",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#173B5E",
    marginBottom: 12,
  },
  filterContainer: {
    gap: 8,
    paddingBottom: 20,
  },
  filterButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  activeFilter: {
    backgroundColor: "#2376C9",
  },
  filterText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#58738D",
  },
  activeFilterText: {
    color: "#FFFFFF",
  },
  orderCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderId: {
    fontSize: 16,
    fontWeight: "800",
    color: "#164A7B",
  },
  orderDate: {
    fontSize: 11,
    color: "#8295A8",
    marginTop: 5,
  },
  statusBadge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  statusText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },
  divider: {
    height: 1,
    backgroundColor: "#EAF0F5",
    marginVertical: 14,
  },
  detailTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#164A7B",
    marginBottom: 8,
  },
  detailText: {
    color: "#58738D",
    fontSize: 12,
    marginBottom: 6,
  },
  productRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  productName: {
    fontSize: 13,
    fontWeight: "700",
    color: "#173B5E",
  },
  productQuantity: {
    fontSize: 11,
    color: "#8295A8",
    marginTop: 4,
  },
  productPrice: {
    fontSize: 12,
    fontWeight: "700",
    color: "#173B5E",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 9,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: "#164A7B",
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: "800",
    color: "#159B82",
  },
  paymentText: {
    fontSize: 11,
    color: "#8295A8",
    marginTop: 5,
  },
  updateButton: {
    backgroundColor: "#2376C9",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    marginTop: 17,
  },
  updateButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  emptyContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 25,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#164A7B",
  },
  emptyText: {
    fontSize: 12,
    color: "#8295A8",
    marginTop: 8,
    textAlign: "center",
  },

  modalOverlay: {
  flex: 1,
  backgroundColor: "rgba(0, 0, 0, 0.5)",
  justifyContent: "center",
  alignItems: "center",
  padding: 20,
},

modalContainer: {
  width: "100%",
  maxWidth: 400,
  backgroundColor: "#FFFFFF",
  borderRadius: 20,
  padding: 22,
  elevation: 8,
},

modalTitle: {
  fontSize: 20,
  fontWeight: "800",
  color: "#164A7B",
  marginBottom: 6,
},

modalSubtitle: {
  fontSize: 13,
  color: "#8295A8",
  marginBottom: 18,
},

statusOption: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#F4F9FE",
  borderLeftWidth: 4,
  borderRadius: 10,
  padding: 15,
  marginBottom: 10,
},

statusDot: {
  width: 10,
  height: 10,
  borderRadius: 5,
  marginRight: 12,
},

statusOptionText: {
  fontSize: 14,
  fontWeight: "700",
  color: "#173B5E",
},

cancelButton: {
  backgroundColor: "#EAF0F5",
  borderRadius: 10,
  padding: 14,
  alignItems: "center",
  marginTop: 8,
},

cancelButtonText: {
  color: "#58738D",
  fontWeight: "700",
  fontSize: 14,
}
});
