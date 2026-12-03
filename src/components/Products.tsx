
import React, { useMemo, useState } from "react";
import {
  launchImageLibraryAsync,
  requestMediaLibraryPermissionsAsync,
  type ImagePickerAsset,
} from "expo-image-picker";

import { uploadProductImage } from "../services/imageService";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Image,
  Pressable,
  StyleSheet,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";

import {
  SAMPLE_PRODUCTS,
  type Category,
  type Product,
} from "./HomePage";

/* -------------------------------------------------------
   Types
------------------------------------------------------- */

export type NewProduct = Omit<Product, "id">;

export interface ProductsPageProps {
  shopName?: string;
  currency?: string;
  initialProducts?: Product[];

  onCreate?: (
    product: NewProduct
  ) => Promise<Product | void> | Product | void;

  onUpdate?: (
    id: string,
    product: Partial<NewProduct>
  ) => Promise<Product | void> | Product | void;

  onDelete?: (
    id: string
  ) => Promise<void> | void;
}

type SortOption =
  | "default"
  | "price-low"
  | "price-high"
  | "name";

type ModalMode = "create" | "edit" | "view" | null;

interface ProductFormValues {
  name: string;
  description: string;
  category: Category;
  price: string;
  oldPrice: string;
  imageUrl: string;
  inStock: boolean;
}

const CATEGORIES: Category[] = [
  "Guitars",
  "Keyboards",
  "Drums",
  "Strings",
  "Wind",
  "Accessories",
];

const EMPTY_FORM: ProductFormValues = {
  name: "",
  description: "",
  category: "Guitars",
  price: "",
  oldPrice: "",
  imageUrl: "",
  inStock: true,
};

/* -------------------------------------------------------
   Helper Functions
------------------------------------------------------- */

const formatPrice = (
  price: number,
  currency: string
) => {
  return `${currency} ${price.toLocaleString("en-LK")}`;
};

/* -------------------------------------------------------
   Products Page
------------------------------------------------------- */

const ProductsPage: React.FC<ProductsPageProps> = ({
  shopName = "MelodyMart",
  currency = "Rs.",
  initialProducts = SAMPLE_PRODUCTS,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const [products, setProducts] = useState<Product[]>(
    initialProducts
  );

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<Category | "All">("All");

  const [sortOption, setSortOption] =
    useState<SortOption>("default");

  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 6;

  const [modalMode, setModalMode] =
    useState<ModalMode>(null);

  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const [formValues, setFormValues] =
    useState<ProductFormValues>(EMPTY_FORM);

  const [busy, setBusy] = useState(false);

  const [selectedImage, setSelectedImage] =
  useState<ImagePickerAsset | null>(null);

  const [errors, setErrors] = useState<
    Partial<Record<keyof ProductFormValues, string>>
  >({});

  /* -----------------------------------------------------
     Filtering and Sorting
  ----------------------------------------------------- */

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (search.trim()) {
      const searchText = search.toLowerCase().trim();

      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(searchText) ||
          product.category.toLowerCase().includes(searchText)
      );
    }

    if (selectedCategory !== "All") {
      result = result.filter(
        (product) =>
          product.category === selectedCategory
      );
    }

    switch (sortOption) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;

      case "name":
        result.sort((a, b) =>
          a.name.localeCompare(b.name)
        );
        break;
    }

    return result;
  }, [products, search, selectedCategory, sortOption]);

  /* -----------------------------------------------------
     Pagination
  ----------------------------------------------------- */

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  /* -----------------------------------------------------
     Form Helpers
  ----------------------------------------------------- */

  const updateField = <K extends keyof ProductFormValues>(
    key: K,
    value: ProductFormValues[K]
  ) => {
    setFormValues((previous) => ({
      ...previous,
      [key]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [key]: undefined,
    }));
  };

  const pickProductImage = async () => {
  try {
    const permission =
      await requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission Required",
        "Please allow gallery access to select a product image."
      );
      return;
    }

    const result = await launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      setSelectedImage(result.assets[0]);
    }
  } catch (error) {
    console.error("Image picker error:", error);
    Alert.alert("Error", "Unable to select an image.");
  }
};

  const openCreateModal = () => {
    setSelectedProduct(null);
    setFormValues(EMPTY_FORM);
    setSelectedImage(null);
    setErrors({});
    setModalMode("create");
  };

  const openEditModal = (product: Product) => {
    setSelectedProduct(product);

    setFormValues({
      name: product.name,
      description: product.description ?? "",
      category: product.category,
      price: String(product.price),
      oldPrice: product.oldPrice
        ? String(product.oldPrice)
        : "",
      imageUrl: product.imageUrl ?? "",
      inStock: product.inStock,
    });

    setErrors({});
    setModalMode("edit");
  };

  const closeModal = () => {
    if (busy) return;

    setModalMode(null);
    setSelectedProduct(null);
    setErrors({});
  };

  /* -----------------------------------------------------
     Validation
  ----------------------------------------------------- */

  const validateForm = () => {
    const newErrors: Partial<
      Record<keyof ProductFormValues, string>
    > = {};

    if (!formValues.name.trim()) {
      newErrors.name = "Product name is required.";
    }

    if (!formValues.price.trim()) {
      newErrors.price = "Price is required.";
    } else if (
      !Number.isFinite(Number(formValues.price)) ||
      Number(formValues.price) <= 0
    ) {
      newErrors.price = "Enter a valid price.";
    }

    if (
      formValues.oldPrice.trim() &&
      (
        !Number.isFinite(Number(formValues.oldPrice)) ||
        Number(formValues.oldPrice) <= 0
      )
    ) {
      newErrors.oldPrice = "Enter a valid old price.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  /* -----------------------------------------------------
     Create / Update Product
  ----------------------------------------------------- */

  
const saveProduct = async () => {
  if (!validateForm()) return;

  try {
    setBusy(true);

    // Upload a newly selected image to Supabase
    let imageUrl = formValues.imageUrl.trim() || undefined;

    if (selectedImage) {
      imageUrl = await uploadProductImage(selectedImage);
    }

    // Prepare product information for Firestore
    const productData: NewProduct = {
      name: formValues.name.trim(),
      description: formValues.description.trim(),
      category: formValues.category,
      price: Number(formValues.price),
      oldPrice: formValues.oldPrice.trim()
        ? Number(formValues.oldPrice)
        : undefined,
      imageUrl,
      inStock: formValues.inStock,
    };

    if (modalMode === "create") {
      const createdProduct = await onCreate?.(productData);

      const newProduct: Product = createdProduct ?? {
        id: Date.now().toString(),
        ...productData,
      };

      setProducts((previous) => [
        newProduct,
        ...previous,
      ]);

      Alert.alert("Success", "Product added successfully.");
    } else if (modalMode === "edit" && selectedProduct) {
      const updatedProduct = await onUpdate?.(
        selectedProduct.id,
        productData
      );

      setProducts((previous) =>
        previous.map((product) =>
          product.id === selectedProduct.id
            ? {
                ...product,
                ...productData,
                ...(updatedProduct ?? {}),
              }
            : product
        )
      );

      Alert.alert("Success", "Product updated successfully.");
    }

    setModalMode(null);
    setSelectedProduct(null);
    setFormValues(EMPTY_FORM);
    setSelectedImage(null);
    setErrors({});
  } catch (error) {
    console.error("Product save error:", error);

    Alert.alert(
      "Error",
      "Unable to save the product. Please check your image upload and try again."
    );
  } finally {
    setBusy(false);
  }
};


  /* -----------------------------------------------------
     Delete Product
  ----------------------------------------------------- */

  const deleteProduct = (product: Product) => {
    Alert.alert(
      "Delete Product",
      `Are you sure you want to delete "${product.name}"?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await onDelete?.(product.id);

              setProducts((previous) =>
                previous.filter(
                  (item) => item.id !== product.id
                )
              );

              if (selectedProduct?.id === product.id) {
                setModalMode(null);
                setSelectedProduct(null);
              }

              Alert.alert(
                "Deleted",
                "Product deleted successfully."
              );
            } catch (error) {
              console.error("Delete error:", error);

              Alert.alert(
                "Error",
                "Unable to delete this product."
              );
            }
          },
        },
      ]
    );
  };

  /* -----------------------------------------------------
     Stock Toggle
  ----------------------------------------------------- */

  const toggleStock = async (product: Product) => {
    const newStockStatus = !product.inStock;

    try {
      await onUpdate?.(product.id, {
        inStock: newStockStatus,
      });

      setProducts((previous) =>
        previous.map((item) =>
          item.id === product.id
            ? { ...item, inStock: newStockStatus }
            : item
        )
      );
    } catch (error) {
      console.error("Stock update error:", error);

      Alert.alert(
        "Error",
        "Unable to update stock status."
      );
    }
  };

  /* -----------------------------------------------------
     Product Card
  ----------------------------------------------------- */

  const renderProduct = (product: Product) => (
    <View key={product.id} style={styles.productCard}>
      <Pressable
        onPress={() => {
          setSelectedProduct(product);
          setModalMode("view");
        }}
      >
        <View style={styles.imageContainer}>
          {product.imageUrl ? (
            <Image
              source={{ uri: product.imageUrl }}
              style={styles.productImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.placeholderEmoji}>
                🎵
              </Text>
            </View>
          )}

          {product.badge && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {product.badge}
              </Text>
            </View>
          )}
        </View>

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

          <Text style={styles.productPrice}>
            {formatPrice(product.price, currency)}
          </Text>

          {product.oldPrice && (
            <Text style={styles.oldPrice}>
              {formatPrice(product.oldPrice, currency)}
            </Text>
          )}

          <Text
            style={[
              styles.stockText,
              product.inStock
                ? styles.inStock
                : styles.outOfStock,
            ]}
          >
            {product.inStock
              ? "● In Stock"
              : "● Out of Stock"}
          </Text>
        </View>
      </Pressable>

      <View style={styles.cardActions}>
        <Pressable
          style={styles.editButton}
          onPress={() => openEditModal(product)}
        >
          <Text style={styles.editButtonText}>
            Edit
          </Text>
        </Pressable>

        <Pressable
          style={styles.stockButton}
          onPress={() => toggleStock(product)}
        >
          <Text style={styles.stockButtonText}>
            {product.inStock ? "Out of stock" : "In stock"}
          </Text>
        </Pressable>

        <Pressable
          style={styles.deleteButton}
          onPress={() => deleteProduct(product)}
        >
          <Text style={styles.deleteButtonText}>
            Delete
          </Text>
        </Pressable>
      </View>
    </View>
  );

  /* -----------------------------------------------------
     Product Form Input
  ----------------------------------------------------- */

  const renderInput = (
    key: "name" | "price" | "oldPrice" | "imageUrl",
    placeholder: string,
    keyboardType: "default" | "numeric" = "default"
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>
        {placeholder}
      </Text>

      <TextInput
        style={[
          styles.textInput,
          errors[key] && styles.inputError,
        ]}
        value={formValues[key]}
        onChangeText={(value) => updateField(key, value)}
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        keyboardType={keyboardType}
        autoCapitalize={
          key === "imageUrl" ? "none" : "sentences"
        }
        editable={!busy}
      />

      {errors[key] && (
        <Text style={styles.errorText}>
          {errors[key]}
        </Text>
      )}
    </View>
  );

  /* -----------------------------------------------------
     Main UI
  ----------------------------------------------------- */

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}

        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>
              🎵 {shopName}
            </Text>

            <Text style={styles.headerSubtitle}>
              Discover your perfect sound
            </Text>
          </View>

          <Pressable
            style={styles.addButton}
            onPress={openCreateModal}
          >
            <Text style={styles.addButtonText}>
              + Add
            </Text>
          </Pressable>
        </View>

        {/* Page Heading */}

        <View style={styles.headingSection}>
          <Text style={styles.pageTitle}>
            Our Products
          </Text>

          <Text style={styles.pageDescription}>
            Explore our collection of musical instruments
            and accessories.
          </Text>
        </View>

        {/* Search */}

        <TextInput
          style={styles.searchInput}
          placeholder="Search instruments..."
          placeholderTextColor="#94A3B8"
          value={search}
          onChangeText={(value) => {
            setSearch(value);
            setCurrentPage(1);
          }}
        />

        {/* Categories */}

        <Text style={styles.sectionTitle}>
          Categories
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        >
          {(["All", ...CATEGORIES] as const).map(
            (category) => (
              <Pressable
                key={category}
                style={[
                  styles.categoryButton,
                  selectedCategory === category &&
                    styles.selectedCategoryButton,
                ]}
                onPress={() => {
                  setSelectedCategory(category);
                  setCurrentPage(1);
                }}
              >
                <Text
                  style={[
                    styles.categoryButtonText,
                    selectedCategory === category &&
                      styles.selectedCategoryText,
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            )
          )}
        </ScrollView>

        {/* Sorting */}

        <View style={styles.sortHeader}>
          <Text style={styles.sectionTitle}>
            All Instruments ({filteredProducts.length})
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sortList}
        >
          {[
            { label: "Default", value: "default" },
            { label: "Price: Low to High", value: "price-low" },
            { label: "Price: High to Low", value: "price-high" },
            { label: "Name", value: "name" },
          ].map((option) => (
            <Pressable
              key={option.value}
              style={[
                styles.sortButton,
                sortOption === option.value &&
                  styles.selectedSortButton,
              ]}
              onPress={() => {
                setSortOption(option.value as SortOption);
                setCurrentPage(1);
              }}
            >
              <Text
                style={[
                  styles.sortButtonText,
                  sortOption === option.value &&
                    styles.selectedSortText,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Product List */}

        {paginatedProducts.length > 0 ? (
          <View style={styles.productGrid}>
            {paginatedProducts.map(renderProduct)}
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🔍</Text>

            <Text style={styles.emptyTitle}>
              No products found
            </Text>

            <Text style={styles.emptyDescription}>
              Try changing your search or category.
            </Text>
          </View>
        )}

        {/* Pagination */}

        {filteredProducts.length > ITEMS_PER_PAGE && (
          <View style={styles.pagination}>
            <Pressable
              style={[
                styles.pageButton,
                safePage === 1 && styles.disabledButton,
              ]}
              disabled={safePage === 1}
              onPress={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
            >
              <Text style={styles.pageButtonText}>
                Previous
              </Text>
            </Pressable>

            <Text style={styles.pageNumber}>
              {safePage} / {totalPages}
            </Text>

            <Pressable
              style={[
                styles.pageButton,
                safePage === totalPages &&
                  styles.disabledButton,
              ]}
              disabled={safePage === totalPages}
              onPress={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
            >
              <Text style={styles.pageButtonText}>
                Next
              </Text>
            </Pressable>
          </View>
        )}

        {/* Footer */}

        <View style={styles.footer}>
          <Text style={styles.footerLogo}>
            🎵 {shopName}
          </Text>

          <Text style={styles.footerText}>
            Find your sound. Play your passion.
          </Text>

          <Text style={styles.copyright}>
            © {new Date().getFullYear()} {shopName}
          </Text>
        </View>
      </ScrollView>

      {/* -------------------------------------------------
         Create / Edit Modal
      ------------------------------------------------- */}

      <Modal
        visible={
          modalMode === "create" || modalMode === "edit"
        }
        animationType="slide"
        transparent
        onRequestClose={closeModal}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.formModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {modalMode === "create"
                  ? "Add New Product"
                  : "Edit Product"}
              </Text>

              <Pressable
                onPress={closeModal}
                disabled={busy}
              >
                <Text style={styles.closeButton}>✕</Text>
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {renderInput("name", "Product Name")}

              {renderInput(
                "price",
                "Price (Rs.)",
                "numeric"
              )}

              {renderInput(
                "oldPrice",
                "Old Price (Optional)",
                "numeric"
              )}

              {/* Product Image Upload */}

<View style={styles.inputGroup}>
  <Text style={styles.inputLabel}>
    Product Image
  </Text>

  <Pressable
    style={styles.imageUploadButton}
    onPress={pickProductImage}
    disabled={busy}
  >
    <Text style={styles.imageUploadText}>
      {selectedImage || formValues.imageUrl
        ? "Change Product Image"
        : "Choose Image from Gallery"}
    </Text>
  </Pressable>

  {(selectedImage || formValues.imageUrl) && (
    <Image
      source={{
        uri: selectedImage?.uri || formValues.imageUrl,
      }}
      style={styles.imagePreview}
      resizeMode="cover"
    />
  )}

  <Text style={styles.imageUploadHint}>
    Select a product image from your phone gallery.
  </Text>
</View>

              {/* Description */}

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  Description
                </Text>

                <TextInput
                  style={[
                    styles.textInput,
                    styles.descriptionInput,
                  ]}
                  value={formValues.description}
                  onChangeText={(value) =>
                    updateField("description", value)
                  }
                  placeholder="Enter product description"
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={4}
                  editable={!busy}
                />
              </View>

              {/* Category */}

              <Text style={styles.inputLabel}>
                Category
              </Text>

              <View style={styles.formCategoryList}>
                {CATEGORIES.map((category) => (
                  <Pressable
                    key={category}
                    style={[
                      styles.formCategoryButton,
                      formValues.category === category &&
                        styles.selectedFormCategory,
                    ]}
                    onPress={() =>
                      updateField("category", category)
                    }
                    disabled={busy}
                  >
                    <Text
                      style={[
                        styles.formCategoryText,
                        formValues.category === category &&
                          styles.selectedFormCategoryText,
                      ]}
                    >
                      {category}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Stock */}

              <Pressable
                style={styles.stockCheckbox}
                onPress={() =>
                  updateField(
                    "inStock",
                    !formValues.inStock
                  )
                }
                disabled={busy}
              >
                <Text style={styles.checkboxIcon}>
                  {formValues.inStock ? "☑" : "☐"}
                </Text>

                <Text style={styles.stockCheckboxText}>
                  Product is in stock
                </Text>
              </Pressable>

              {/* Save */}

              <Pressable
                style={[
                  styles.saveButton,
                  busy && styles.disabledButton,
                ]}
                onPress={saveProduct}
                disabled={busy}
              >
                {busy ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveButtonText}>
                    {modalMode === "create"
                      ? "Add Product"
                      : "Save Changes"}
                  </Text>
                )}
              </Pressable>

              <Pressable
                style={styles.cancelButton}
                onPress={closeModal}
                disabled={busy}
              >
                <Text style={styles.cancelButtonText}>
                  Cancel
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* -------------------------------------------------
         Product Details Modal
      ------------------------------------------------- */}

      <Modal
        visible={modalMode === "view"}
        animationType="fade"
        transparent
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.detailsModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Product Details
              </Text>

              <Pressable onPress={closeModal}>
                <Text style={styles.closeButton}>✕</Text>
              </Pressable>
            </View>

            {selectedProduct && (
              <ScrollView
                showsVerticalScrollIndicator={false}
              >
                {selectedProduct.imageUrl ? (
                  <Image
                    source={{
                      uri: selectedProduct.imageUrl,
                    }}
                    style={styles.detailsImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.detailsImagePlaceholder}>
                    <Text style={styles.placeholderEmoji}>
                      🎵
                    </Text>
                  </View>
                )}

                <Text style={styles.detailsCategory}>
                  {selectedProduct.category}
                </Text>

                <Text style={styles.detailsName}>
                  {selectedProduct.name}
                </Text>

                <Text style={styles.detailsPrice}>
                  {formatPrice(
                    selectedProduct.price,
                    currency
                  )}
                </Text>

                {selectedProduct.oldPrice && (
                  <Text style={styles.oldPrice}>
                    Previous price:{" "}
                    {formatPrice(
                      selectedProduct.oldPrice,
                      currency
                    )}
                  </Text>
                )}

                <Text style={styles.detailsDescription}>
                  {selectedProduct.description ||
                    "No description available."}
                </Text>

                <Text
                  style={[
                    styles.stockText,
                    selectedProduct.inStock
                      ? styles.inStock
                      : styles.outOfStock,
                  ]}
                >
                  {selectedProduct.inStock
                    ? "● In Stock"
                    : "● Out of Stock"}
                </Text>

                <Pressable
                  style={styles.saveButton}
                  onPress={() =>
                    openEditModal(selectedProduct)
                  }
                >
                  <Text style={styles.saveButtonText}>
                    Edit Product
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.cancelButton}
                  onPress={closeModal}
                >
                  <Text style={styles.cancelButtonText}>
                    Close
                  </Text>
                </Pressable>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default ProductsPage;

/* -------------------------------------------------------
   Styles
------------------------------------------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F8FC",
  },

  scrollContent: {
    paddingBottom: 30,
  },

  header: {
    backgroundColor: "#14284D",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "android" ? 45 : 55,
    paddingBottom: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  logo: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "bold",
  },

  headerSubtitle: {
    color: "#CBD5E1",
    fontSize: 12,
    marginTop: 5,
  },

  addButton: {
    backgroundColor: "#F59E0B",
    paddingHorizontal: 17,
    paddingVertical: 11,
    borderRadius: 10,
  },

  addButtonText: {
    color: "#14284D",
    fontWeight: "bold",
    fontSize: 14,
  },

  headingSection: {
    paddingHorizontal: 20,
    paddingTop: 25,
    paddingBottom: 15,
  },

  pageTitle: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#14284D",
  },

  pageDescription: {
    color: "#64748B",
    fontSize: 14,
    marginTop: 7,
    lineHeight: 21,
  },

  searchInput: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    marginBottom: 22,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    color: "#14284D",
    fontSize: 15,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#14284D",
    marginHorizontal: 20,
    marginBottom: 12,
  },

  categoryList: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 9,
  },

  categoryButton: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  selectedCategoryButton: {
    backgroundColor: "#14284D",
    borderColor: "#14284D",
  },

  categoryButtonText: {
    color: "#475569",
    fontSize: 13,
    fontWeight: "600",
  },

  selectedCategoryText: {
    color: "#FFFFFF",
  },

  sortHeader: {
    marginBottom: 5,
  },

  sortList: {
    paddingHorizontal: 20,
    paddingBottom: 18,
    gap: 8,
  },

  sortButton: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  selectedSortButton: {
    backgroundColor: "#E0F2FE",
    borderColor: "#0284C7",
  },

  sortButtonText: {
    color: "#475569",
    fontSize: 12,
    fontWeight: "600",
  },

  selectedSortText: {
    color: "#0369A1",
  },

  productGrid: {
    paddingHorizontal: 20,
    gap: 16,
  },

  productCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 2,
  },

  imageContainer: {
    height: 190,
    backgroundColor: "#EAF2FA",
    position: "relative",
  },

  productImage: {
    width: "100%",
    height: "100%",
  },

  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  placeholderEmoji: {
    fontSize: 65,
  },

  badge: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "#F59E0B",
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 7,
  },

  badgeText: {
    color: "#14284D",
    fontSize: 11,
    fontWeight: "bold",
  },

  productInfo: {
    padding: 15,
  },

  productCategory: {
    color: "#0284C7",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 5,
  },

  productName: {
    color: "#14284D",
    fontSize: 18,
    fontWeight: "bold",
  },

  productPrice: {
    color: "#0369A1",
    fontSize: 19,
    fontWeight: "bold",
    marginTop: 10,
  },

  oldPrice: {
    color: "#94A3B8",
    fontSize: 13,
    textDecorationLine: "line-through",
    marginTop: 3,
  },

  stockText: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 10,
  },

  inStock: {
    color: "#16A34A",
  },

  outOfStock: {
    color: "#DC2626",
  },

  cardActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    paddingBottom: 13,
    gap: 7,
  },

  editButton: {
    flex: 1,
    backgroundColor: "#E0F2FE",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },

  editButtonText: {
    color: "#0369A1",
    fontWeight: "bold",
    fontSize: 12,
  },

  stockButton: {
    flex: 1,
    backgroundColor: "#FEF3C7",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },

  stockButtonText: {
    color: "#92400E",
    fontWeight: "bold",
    fontSize: 11,
  },

  deleteButton: {
    flex: 1,
    backgroundColor: "#FEE2E2",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },

  deleteButtonText: {
    color: "#DC2626",
    fontWeight: "bold",
    fontSize: 12,
  },

  emptyContainer: {
    alignItems: "center",
    paddingVertical: 55,
    paddingHorizontal: 20,
  },

  emptyEmoji: {
    fontSize: 45,
  },

  emptyTitle: {
    color: "#14284D",
    fontWeight: "bold",
    fontSize: 19,
    marginTop: 12,
  },

  emptyDescription: {
    color: "#64748B",
    marginTop: 7,
    textAlign: "center",
  },

  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 18,
    marginTop: 25,
    marginBottom: 15,
  },

  pageButton: {
    backgroundColor: "#14284D",
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
  },

  pageButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 12,
  },

  pageNumber: {
    color: "#14284D",
    fontWeight: "bold",
  },

  disabledButton: {
    opacity: 0.4,
  },

  footer: {
    backgroundColor: "#14284D",
    marginTop: 30,
    padding: 25,
    alignItems: "center",
  },

  footerLogo: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "bold",
  },

  footerText: {
    color: "#CBD5E1",
    fontSize: 13,
    marginTop: 8,
  },

  copyright: {
    color: "#94A3B8",
    fontSize: 11,
    marginTop: 18,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    justifyContent: "center",
    padding: 16,
  },

  formModal: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 20,
    maxHeight: "90%",
  },

  detailsModal: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 20,
    maxHeight: "85%",
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  modalTitle: {
    color: "#14284D",
    fontSize: 21,
    fontWeight: "bold",
  },

  closeButton: {
    color: "#64748B",
    fontSize: 23,
    paddingHorizontal: 5,
  },

  inputGroup: {
    marginBottom: 15,
  },

  inputLabel: {
    color: "#14284D",
    fontWeight: "600",
    fontSize: 13,
    marginBottom: 7,
  },

  textInput: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 14,
    color: "#14284D",
  },

  inputError: {
    borderColor: "#DC2626",
  },

  errorText: {
    color: "#DC2626",
    fontSize: 11,
    marginTop: 5,
  },

  descriptionInput: {
    height: 95,
    textAlignVertical: "top",
  },

  formCategoryList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
    marginBottom: 18,
  },

  formCategoryButton: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
  },

  selectedFormCategory: {
    backgroundColor: "#14284D",
  },

  formCategoryText: {
    color: "#475569",
    fontSize: 12,
    fontWeight: "600",
  },

  selectedFormCategoryText: {
    color: "#FFFFFF",
  },

  stockCheckbox: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 9,
  },

  checkboxIcon: {
    fontSize: 22,
    color: "#0369A1",
  },

  stockCheckboxText: {
    color: "#14284D",
    fontSize: 14,
    fontWeight: "600",
  },

  saveButton: {
    backgroundColor: "#14284D",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },

  cancelButton: {
    backgroundColor: "#E2E8F0",
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
    marginBottom: 8,
  },

  cancelButtonText: {
    color: "#334155",
    fontWeight: "bold",
  },

  detailsImage: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    backgroundColor: "#EAF2FA",
  },

  detailsImagePlaceholder: {
    height: 180,
    backgroundColor: "#EAF2FA",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },

  detailsCategory: {
    color: "#0284C7",
    fontWeight: "600",
    marginTop: 18,
  },

  detailsName: {
    color: "#14284D",
    fontSize: 23,
    fontWeight: "bold",
    marginTop: 7,
  },

  detailsPrice: {
    color: "#0369A1",
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 12,
  },

  detailsDescription: {
    color: "#64748B",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 18,
  },

  imageUploadButton: {
  backgroundColor: "#E0F2FE",
  borderWidth: 1,
  borderColor: "#0284C7",
  borderStyle: "dashed",
  paddingVertical: 15,
  borderRadius: 10,
  alignItems: "center",
},

imageUploadText: {
  color: "#0369A1",
  fontWeight: "bold",
  fontSize: 14,
},

imagePreview: {
  width: "100%",
  height: 180,
  borderRadius: 10,
  marginTop: 12,
  backgroundColor: "#EAF2FA",
},

imageUploadHint: {
  color: "#64748B",
  fontSize: 12,
  marginTop: 7,
}
});
