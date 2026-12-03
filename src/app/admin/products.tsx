import React, { useEffect, useState } from "react";
import {
  View,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from "react-native";

import ProductsPage from "../../components/Products";
import type { Product } from "../../components/HomePage";

import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../../services/productService";

export default function AdminProductsScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Load products from Firestore
  const loadProducts = async () => {
    try {
      setLoading(true);

      const firebaseProducts = await getProducts();

      setProducts(firebaseProducts);
    } catch (error) {
      console.error("Load products error:", error);
      Alert.alert("Error", "Unable to load products from Firebase.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Add a product
  const handleCreate = async (
    product: Omit<Product, "id">
  ): Promise<Product> => {
    const newProduct = await createProduct(product);

    return newProduct;
  };

  // Update a product
  const handleUpdate = async (
    id: string,
    product: Partial<Omit<Product, "id">>
  ): Promise<void> => {
    await updateProduct(id, product);
  };

  // Delete a product
  const handleDelete = async (id: string): Promise<void> => {
    await deleteProduct(id);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2376C9" />
      </View>
    );
  }

  return (
    <ProductsPage
      shopName="MelodyMart Admin"
      currency="Rs."
      initialProducts={products}
      onCreate={handleCreate}
      onUpdate={handleUpdate}
      onDelete={handleDelete}
    />
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#EAF5FF",
  },
});