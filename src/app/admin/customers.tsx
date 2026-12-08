
import React, { useEffect, useMemo, useState } from "react";

import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  Alert,
} from "react-native";

import { Users, Search, Mail, Calendar, RefreshCw } from "lucide-react-native";

import {
  getCustomers,
  type Customer,
} from "../../services/customerService";

export default function AdminCustomersScreen() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadCustomers = async () => {
    try {
      const data = await getCustomers();
      setCustomers(data);
    } catch (error) {
      console.error(error);
      Alert.alert(
        "Error",
        "Unable to load customer accounts."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const filteredCustomers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(keyword) ||
        customer.email.toLowerCase().includes(keyword)
    );
  }, [customers, search]);

  const formatDate = (timestamp?: Customer["createdAt"]) => {
  if (!timestamp) return "Date unavailable";

  let date: Date;

  if (timestamp instanceof Date) {
    date = timestamp;
  } else if (typeof timestamp === "string") {
    date = new Date(timestamp);
  } else {
    date = timestamp.toDate();
  }

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-LK");
};

  const handleRefresh = () => {
    setRefreshing(true);
    loadCustomers();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2376C9" />
        <Text style={styles.loadingText}>
          Loading customers...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>
            Customer Management
          </Text>

          <Text style={styles.subtitle}>
            View registered customer accounts
          </Text>
        </View>

        <Pressable
          style={styles.refreshButton}
          onPress={handleRefresh}
        >
          <RefreshCw size={20} color="#2376C9" />
        </Pressable>
      </View>

      {/* Customer Count */}
      <View style={styles.countCard}>
        <View style={styles.countIcon}>
          <Users size={25} color="#2376C9" />
        </View>

        <View>
          <Text style={styles.countLabel}>
            Total Customers
          </Text>

          <Text style={styles.countNumber}>
            {customers.length}
          </Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Search size={20} color="#64748B" />

        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or email..."
          placeholderTextColor="#94A3B8"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Customer List */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={["#2376C9"]}
          />
        }
      >
        <Text style={styles.sectionTitle}>
          Registered Customers ({filteredCustomers.length})
        </Text>

        {filteredCustomers.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Users size={42} color="#94A3B8" />

            <Text style={styles.emptyTitle}>
              No customers found
            </Text>

            <Text style={styles.emptyText}>
              No matching customer accounts are available.
            </Text>
          </View>
        ) : (
          filteredCustomers.map((customer) => (
            <View
              key={customer.uid}
              style={styles.customerCard}
            >
              {/* Customer Avatar */}
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {customer.name.charAt(0).toUpperCase()}
                </Text>
              </View>

              {/* Customer Details */}
              <View style={styles.customerInfo}>
                <Text style={styles.customerName}>
                  {customer.name}
                </Text>

                <View style={styles.detailRow}>
                  <Mail size={14} color="#64748B" />

                  <Text style={styles.detailText}>
                    {customer.email}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Calendar size={14} color="#64748B" />

                  <Text style={styles.detailText}>
                    Joined: {formatDate(customer.createdAt)}
                  </Text>
                </View>

                <View style={styles.roleBadge}>
                  <Text style={styles.roleText}>
                    CUSTOMER
                  </Text>
                </View>
              </View>
            </View>
          ))
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F8FC",
    padding: 18,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F8FC",
  },

  loadingText: {
    marginTop: 12,
    color: "#64748B",
    fontSize: 14,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },

  title: {
    fontSize: 23,
    fontWeight: "800",
    color: "#14284D",
  },

  subtitle: {
    color: "#64748B",
    fontSize: 13,
    marginTop: 5,
  },

  refreshButton: {
    width: 43,
    height: 43,
    backgroundColor: "#E7F1FF",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  countCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 16,
    marginBottom: 20,
    elevation: 2,
  },

  countIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: "#E7F1FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },

  countLabel: {
    fontSize: 13,
    color: "#64748B",
  },

  countNumber: {
    fontSize: 25,
    fontWeight: "800",
    color: "#14284D",
    marginTop: 3,
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 22,
    height: 50,
  },

  searchInput: {
    flex: 1,
    marginLeft: 10,
    color: "#14284D",
    fontSize: 14,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#14284D",
    marginBottom: 14,
  },

  customerCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 15,
    marginBottom: 12,
    elevation: 1,
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E7F1FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 13,
  },

  avatarText: {
    fontSize: 19,
    fontWeight: "800",
    color: "#2376C9",
  },

  customerInfo: {
    flex: 1,
  },

  customerName: {
    fontSize: 16,
    fontWeight: "800",
    color: "#14284D",
    marginBottom: 7,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },

  detailText: {
    fontSize: 12,
    color: "#64748B",
    marginLeft: 7,
    flexShrink: 1,
  },

  roleBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#E7F1FF",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
    marginTop: 5,
  },

  roleText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#2376C9",
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 35,
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#14284D",
    marginTop: 14,
  },

  emptyText: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "center",
    marginTop: 7,
  },
});
