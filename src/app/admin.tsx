
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { logoutUser } from "../services/authService";
import {getDashboardStats,type DashboardStats,} from "../services/dashboardService";
  
  

import {
  Package,
  ShoppingBag,
  Users,
  TrendingUp,
  Plus,
  ClipboardList,
  BarChart3,
  LogOut,
  Music,
  ChevronRight,
} from "lucide-react-native";


export default function Admin() {
  const router = useRouter();

  const [stats, setStats] = useState<DashboardStats>({
  totalProducts: 0,
  totalOrders: 0,
  totalCustomers: 0,
  totalRevenue: 0,
});

const [statsLoading, setStatsLoading] = useState(true);

useFocusEffect(
  useCallback(() => {
    let isActive = true;

    const loadStats = async () => {
      try {
        const data = await getDashboardStats();

        if (isActive) {
          setStats(data);
        }
      } catch (error) {
        console.error("Dashboard statistics error:", error);

        if (isActive) {
          Alert.alert(
            "Error",
            "Unable to load store statistics."
          );
        }
      } finally {
        if (isActive) {
          setStatsLoading(false);
        }
      }
    };

    loadStats();

    return () => {
      isActive = false;
    };
  }, [])
);

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              await logoutUser();
              router.replace("/login");
            } catch {
              Alert.alert("Error", "Unable to logout. Please try again.");
            }
          },
        },
      ]
    );
  };

  const dashboardStats = [
  {
    title: "Total Products",
    value: statsLoading ? "..." : String(stats.totalProducts),
    icon: Package,
    color: "#2376C9",
    background: "#E5F2FF",
  },
  {
    title: "Total Orders",
    value: statsLoading ? "..." : String(stats.totalOrders),
    icon: ShoppingBag,
    color: "#159B82",
    background: "#E2F7F1",
  },
  {
    title: "Customers",
    value: statsLoading ? "..." : String(stats.totalCustomers),
    icon: Users,
    color: "#9564C7",
    background: "#F0E8FA",
  },
  {
    title: "Total Revenue",
    value: statsLoading
      ? "..."
      : `Rs. ${stats.totalRevenue.toLocaleString("en-LK")}`,
    icon: TrendingUp,
    color: "#E69A32",
    background: "#FFF3DF",
  },
];


  const managementItems = [
    {
      title: "Manage Products",
      description: "Add, edit and delete musical instruments",
      icon: Package,
      color: "#2376C9",
      background: "#E5F2FF",
      route: "/admin/products",
    },
    {
      title: "Manage Orders",
      description: "View and update customer orders",
      icon: ClipboardList,
      color: "#159B82",
      background: "#E2F7F1",
      route: "/admin/orders",
    },
    {
      title: "Manage Customers",
      description: "View registered customer accounts",
      icon: Users,
      color: "#9564C7",
      background: "#F0E8FA",
      route: "/admin/customers",
    },
    {
      title: "Sales Reports",
      description: "View sales and revenue information",
      icon: BarChart3,
      color: "#E69A32",
      background: "#FFF3DF",
      route: "/admin/reports",
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
       
        <View style={styles.header}>
          <View style={styles.brandContainer}>
            <View style={styles.logo}>
              <Music size={25} color="#FFFFFF" />
            </View>

            <View>
              <Text style={styles.brandName}>MelodyMart</Text>
              <Text style={styles.adminLabel}>ADMIN PANEL</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <LogOut size={19} color="#D9534F" />
          </TouchableOpacity>
        </View>

        
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeText}>Welcome Back!</Text>
          <Text style={styles.adminName}>MelodyMart Admin 👋</Text>
          <Text style={styles.welcomeDescription}>
            Manage your music store from one place.
          </Text>
        </View>

        
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <Text style={styles.sectionSubtitle}>Store statistics</Text>
        </View>

        <View style={styles.statsGrid}>
          {dashboardStats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <View style={styles.statCard} key={index}>
                <View
                  style={[
                    styles.statIcon,
                    { backgroundColor: stat.background },
                  ]}
                >
                  <Icon size={23} color={stat.color} />
                </View>

                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statTitle}>{stat.title}</Text>
              </View>
            );
          })}
        </View>

        
       

        
        <View style={styles.managementHeader}>
          <Text style={styles.sectionTitle}>Store Management</Text>
          <Text style={styles.sectionSubtitle}>
            Manage your shop activities
          </Text>
        </View>

        <View style={styles.managementList}>
          {managementItems.map((item, index) => {
            const Icon = item.icon;

            return (
              <TouchableOpacity
                key={index}
                style={styles.managementCard}
                activeOpacity={0.75}
                onPress={() => router.push(item.route as any)}
              >
                <View
                  style={[
                    styles.managementIcon,
                    { backgroundColor: item.background },
                  ]}
                >
                  <Icon size={24} color={item.color} />
                </View>

                <View style={styles.managementText}>
                  <Text style={styles.managementTitle}>
                    {item.title}
                  </Text>
                  <Text style={styles.managementDescription}>
                    {item.description}
                  </Text>
                </View>

                <ChevronRight size={20} color="#9AAFC1" />
              </TouchableOpacity>
            );
          })}
        </View>

        
        <View style={styles.footer}>
          <Text style={styles.footerBrand}>MelodyMart</Text>
          <Text style={styles.footerText}>
            Admin Dashboard • Manage your musical world
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EAF5FF",
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 35,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 30,
  },

  brandContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  logo: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#2376C9",
    justifyContent: "center",
    alignItems: "center",
  },

  brandName: {
    fontSize: 21,
    fontWeight: "800",
    color: "#164A7B",
  },

  adminLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: "#2376C9",
    letterSpacing: 2,
    marginTop: 3,
  },

  logoutButton: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  welcomeSection: {
    backgroundColor: "#2376C9",
    borderRadius: 22,
    padding: 23,
    marginBottom: 28,
  },

  welcomeText: {
    color: "#D8ECFF",
    fontSize: 14,
  },

  adminName: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "800",
    marginTop: 7,
  },

  welcomeDescription: {
    color: "#E0F0FF",
    fontSize: 13,
    marginTop: 9,
  },

  sectionHeader: {
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#173B5E",
  },

  sectionSubtitle: {
    fontSize: 12,
    color: "#8295A8",
    marginTop: 5,
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 25,
  },

  statCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 15,
    minHeight: 135,
    elevation: 2,
    shadowColor: "#164A7B",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },

  statIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 13,
  },

  statValue: {
    fontSize: 20,
    fontWeight: "800",
    color: "#173B5E",
  },

  statTitle: {
    fontSize: 12,
    color: "#8295A8",
    marginTop: 5,
  },

  addProductButton: {
    backgroundColor: "#164A7B",
    borderRadius: 17,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 30,
  },

  addIconContainer: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 13,
  },

  addProductTextContainer: {
    flex: 1,
  },

  addProductTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  addProductDescription: {
    fontSize: 11,
    color: "#D5E9FA",
    marginTop: 5,
  },

  managementHeader: {
    marginBottom: 15,
  },

  managementList: {
    gap: 12,
  },

  managementCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    elevation: 2,
    shadowColor: "#164A7B",
    shadowOpacity: 0.04,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },

  managementIcon: {
    width: 47,
    height: 47,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 13,
  },

  managementText: {
    flex: 1,
  },

  managementTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#173B5E",
  },

  managementDescription: {
    fontSize: 11,
    color: "#8295A8",
    marginTop: 5,
  },

  footer: {
    alignItems: "center",
    marginTop: 30,
  },

  footerBrand: {
    fontSize: 16,
    fontWeight: "800",
    color: "#164A7B",
  },

  footerText: {
    fontSize: 11,
    color: "#8295A8",
    marginTop: 5,
    textAlign: "center",
  },
});
