import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Image,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Search, ShoppingCart, Package } from "lucide-react-native";

import {
  getProducts,
  type FirebaseProduct,
} from "../services/productService";

type Category =
  | "All"
  | "Guitars"
  | "Keyboards"
  | "Drums"
  | "Strings"
  | "Wind"
  | "Accessories";

const CATEGORIES: Category[] = [
  "All",
  "Guitars",
  "Keyboards",
  "Drums",
  "Strings",
  "Wind",
  "Accessories",
];

export default function CustomerProducts() {
  const [products, setProducts] = useState<FirebaseProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<Category>("All");

  const loadProducts = async () => {
    try {
      setLoading(true);

      const firebaseProducts = await getProducts();

      // Only show active products to customers
      const activeProducts = firebaseProducts.filter(
        (product) => product.inStock !== false
      );

      setProducts(activeProducts);
    } catch (error) {
      console.error("Customer products loading error:", error);

      Alert.alert(
        "Error",
        "Unable to load products from Firebase."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const search = searchText.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        !search ||
        product.name.toLowerCase().includes(search) ||
        product.category.toLowerCase().includes(search) ||
        product.description?.toLowerCase().includes(search);

      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, searchText, selectedCategory]);

  const formatPrice = (price: number) => {
    return `Rs. ${price.toLocaleString("en-LK")}`;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2376C9" />

        <Text style={styles.loadingText}>
          Loading products...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>🎵 MelodyMart</Text>

          <Text style={styles.subtitle}>
            Discover your perfect sound
          </Text>
        </View>

        <Pressable style={styles.cartButton}>
          <ShoppingCart size={22} color="#FFFFFF" />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* PAGE TITLE */}
        <Text style={styles.pageTitle}>
          Browse Products
        </Text>

        <Text style={styles.pageDescription}>
          Explore our collection of musical instruments
          and accessories.
        </Text>

        {/* SEARCH */}
        <View style={styles.searchContainer}>
          <Search size={20} color="#64748B" />

          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search instruments..."
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
          />
        </View>

        {/* CATEGORIES */}
        <Text style={styles.sectionTitle}>
          Categories
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryContainer}
        >
          {CATEGORIES.map((category) => {
            const selected = selectedCategory === category;

            return (
              <Pressable
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={[
                  styles.categoryButton,
                  selected && styles.categoryButtonSelected,
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selected && styles.categoryTextSelected,
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* PRODUCT COUNT */}
        <View style={styles.resultRow}>
          <Text style={styles.resultText}>
            {filteredProducts.length} Products
          </Text>
        </View>

        {/* PRODUCTS */}
        {filteredProducts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Package size={50} color="#94A3B8" />

            <Text style={styles.emptyTitle}>
              No products found
            </Text>

            <Text style={styles.emptyText}>
              Try another search or category.
            </Text>
          </View>
        ) : (
          <View style={styles.productGrid}>
            {filteredProducts.map((product) => (
              <View
                key={product.id}
                style={styles.productCard}
              >
                {/* PRODUCT IMAGE */}
                {product.imageUrl ? (
                  <Image
                    source={{
                      uri: product.imageUrl,
                    }}
                    style={styles.productImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <Text style={styles.placeholderIcon}>
                      🎵
                    </Text>
                  </View>
                )}

                {/* PRODUCT INFO */}
                <View style={styles.productInfo}>
                  <Text style={styles.productCategory}>
                    {product.category}
                  </Text>

                  <Text
                    style={styles.productName}
                    numberOfLines={2}
                  >
                    {product.name}
                  </Text>

                  {product.description ? (
                    <Text
                      style={styles.productDescription}
                      numberOfLines={2}
                    >
                      {product.description}
                    </Text>
                  ) : null}

                  <View style={styles.priceContainer}>
                    <Text style={styles.price}>
                      {formatPrice(product.price)}
                    </Text>

                    {product.oldPrice ? (
                      <Text style={styles.oldPrice}>
                        {formatPrice(product.oldPrice)}
                      </Text>
                    ) : null}
                  </View>

                  <Text style={styles.stockText}>
                    ● In Stock
                  </Text>

                  <Pressable
                    style={styles.viewButton}
                    onPress={() =>
                      Alert.alert(
                        product.name,
                        product.description ||
                          "Product details"
                      )
                    }
                  >
                    <Text style={styles.viewButtonText}>
                      View Product
                    </Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F8FC",
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#EAF5FF",
  },

  loadingText: {
    marginTop: 12,
    color: "#64748B",
    fontSize: 15,
  },

  header: {
    backgroundColor: "#14284D",
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  logo: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "800",
  },

  subtitle: {
    color: "#CBD5E1",
    fontSize: 12,
    marginTop: 4,
  },

  cartButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#2376C9",
    justifyContent: "center",
    alignItems: "center",
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  pageTitle: {
    color: "#14284D",
    fontSize: 28,
    fontWeight: "800",
    marginTop: 8,
  },

  pageDescription: {
    color: "#64748B",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
    marginBottom: 18,
  },

  searchContainer: {
    height: 50,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D7E2EF",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
  },

  searchInput: {
    flex: 1,
    marginLeft: 10,
    color: "#14284D",
    fontSize: 14,
  },

  sectionTitle: {
    color: "#14284D",
    fontSize: 18,
    fontWeight: "800",
    marginTop: 24,
    marginBottom: 12,
  },

  categoryContainer: {
    gap: 10,
    paddingRight: 10,
  },

  categoryButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D7E2EF",
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 22,
  },

  categoryButtonSelected: {
    backgroundColor: "#2376C9",
    borderColor: "#2376C9",
  },

  categoryText: {
    color: "#475569",
    fontSize: 13,
    fontWeight: "600",
  },

  categoryTextSelected: {
    color: "#FFFFFF",
  },

  resultRow: {
    marginTop: 24,
    marginBottom: 12,
  },

  resultText: {
    color: "#14284D",
    fontSize: 17,
    fontWeight: "800",
  },

  productGrid: {
    gap: 16,
  },

  productCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  productImage: {
    width: "100%",
    height: 220,
    backgroundColor: "#EAF2FA",
  },

  imagePlaceholder: {
    width: "100%",
    height: 220,
    backgroundColor: "#EAF2FA",
    justifyContent: "center",
    alignItems: "center",
  },

  placeholderIcon: {
    fontSize: 48,
  },

  productInfo: {
    padding: 16,
  },

  productCategory: {
    color: "#2376C9",
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 5,
  },

  productName: {
    color: "#14284D",
    fontSize: 19,
    fontWeight: "800",
  },

  productDescription: {
    color: "#64748B",
    fontSize: 13,
    lineHeight: 19,
    marginTop: 7,
  },

  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 12,
  },

  price: {
    color: "#2376C9",
    fontSize: 19,
    fontWeight: "800",
  },

  oldPrice: {
    color: "#94A3B8",
    fontSize: 13,
    textDecorationLine: "line-through",
  },

  stockText: {
    color: "#15803D",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8,
  },

  viewButton: {
    backgroundColor: "#2376C9",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 14,
  },

  viewButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },

  emptyContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 50,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  emptyTitle: {
    color: "#14284D",
    fontSize: 18,
    fontWeight: "800",
    marginTop: 12,
  },

  emptyText: {
    color: "#64748B",
    fontSize: 13,
    marginTop: 6,
  },
});