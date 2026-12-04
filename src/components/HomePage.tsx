
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Image,
  Pressable,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { LogOut } from "lucide-react-native";
import { useRouter } from "expo-router";
import { logoutUser } from "../services/authService";
import { getProducts } from "../services/productService";

export type Category =
  | "Guitars"
  | "Keyboards"
  | "Drums"
  | "Strings"
  | "Wind"
  | "Accessories";

export interface Product {
  id: string;
  name: string;
  description?: string;
  category: Category;
  price: number;
  oldPrice?: number;
  badge?: "New" | "Sale" | "Popular";
  inStock: boolean;
  imageUrl?: string;
}



const CATEGORIES: {
  name: Category;
  icon: string;
  description: string;
}[] = [
  {
    name: "Guitars",
    icon: "🎸",
    description: "Acoustic and electric guitars",
  },
  {
    name: "Keyboards",
    icon: "🎹",
    description: "Pianos and keyboards",
  },
  {
    name: "Drums",
    icon: "🥁",
    description: "Drum kits and percussion",
  },
  {
    name: "Strings",
    icon: "🎻",
    description: "Violins and cellos",
  },
  {
    name: "Wind",
    icon: "🎷",
    description: "Brass and woodwind",
  },
  {
    name: "Accessories",
    icon: "🎧",
    description: "Musical accessories",
  },
];

export const SAMPLE_PRODUCTS: Product[] = [
  {
    id: "p1",
    name: "Acoustic Guitar",
    category: "Guitars",
    price: 45000,
    oldPrice: 52000,
    badge: "Sale",
    inStock: true,
  },
  {
    id: "p2",
    name: "Digital Piano 88 Keys",
    category: "Keyboards",
    price: 125000,
    badge: "Popular",
    inStock: true,
  },
  {
    id: "p3",
    name: "Professional Drum Kit",
    category: "Drums",
    price: 185000,
    inStock: true,
  },
  {
    id: "p4",
    name: "Student Violin",
    category: "Strings",
    price: 35000,
    badge: "New",
    inStock: true,
  },
  {
    id: "p5",
    name: "Alto Saxophone",
    category: "Wind",
    price: 95000,
    inStock: false,
  },
  {
    id: "p6",
    name: "Studio Headphones",
    category: "Accessories",
    price: 12500,
    badge: "New",
    inStock: true,
  },
  {
    id: "p7",
    name: "Electric Guitar",
    category: "Guitars",
    price: 78000,
    badge: "Popular",
    inStock: true,
  },
  {
    id: "p8",
    name: "MIDI Keyboard",
    category: "Keyboards",
    price: 42000,
    inStock: true,
  },
];

const SLIDES = [
  {
    tag: "START YOUR MUSICAL JOURNEY",
    title: "Find Your Perfect Instrument",
    description:
      "Discover quality musical instruments for every musician.",
    icon: "🎸",
    category: "Guitars" as Category,
  },
  {
    tag: "EXPLORE THE COLLECTION",
    title: "Create Beautiful Music",
    description:
      "Explore keyboards and digital pianos for every style.",
    icon: "🎹",
    category: "Keyboards" as Category,
  },
  {
    tag: "FEEL THE RHYTHM",
    title: "Bring Your Music to Life",
    description:
      "Discover drum kits and percussion instruments.",
    icon: "🥁",
    category: "Drums" as Category,
  },
];

const BUDGETS = [15000, 30000, 60000];



const formatPrice = (price: number) =>
  `Rs. ${price.toLocaleString("en-LK")}`;



interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onWishlist: () => void;
  onAddToCart: () => void;
}



const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onWishlist,
  onAddToCart,
}) => {
  return (
    <View style={styles.productCard}>
      <View style={styles.productImageContainer}>
        {product.imageUrl ? (
          <Image
            source={{ uri: product.imageUrl }}
            style={styles.productImage}
            resizeMode="cover"
          />
        ) : (
          <Text style={styles.productEmoji}>
            {CATEGORIES.find(
              (category) => category.name === product.category
            )?.icon ?? "🎵"}
          </Text>
        )}

        {product.badge && (
          <View
            style={[
              styles.badge,
              product.badge === "Sale" && styles.saleBadge,
              product.badge === "New" && styles.newBadge,
              product.badge === "Popular" && styles.popularBadge,
            ]}
          >
            <Text style={styles.badgeText}>
              {product.badge}
            </Text>
          </View>
        )}

        <Pressable
          onPress={onWishlist}
          style={styles.wishlistButton}
          accessibilityRole="button"
          accessibilityLabel={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
        >
          <Text style={styles.wishlistText}>
            {isWishlisted ? "♥" : "♡"}
          </Text>
        </Pressable>
      </View>

      <View style={styles.productDetails}>
        <Text style={styles.productCategory}>
          {product.category}
        </Text>

        <Text style={styles.productName} numberOfLines={2}>
          {product.name}
        </Text>

        <View style={styles.priceContainer}>
          <Text style={styles.productPrice}>
            {formatPrice(product.price)}
          </Text>

          {product.oldPrice !== undefined && (
            <Text style={styles.oldPrice}>
              {formatPrice(product.oldPrice)}
            </Text>
          )}
        </View>

        <Pressable
          onPress={onAddToCart}
          disabled={!product.inStock}
          style={[
            styles.addToCartButton,
            !product.inStock && styles.disabledButton,
          ]}
        >
          <Text style={styles.addToCartText}>
            {product.inStock ? "Add to Cart" : "Out of Stock"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};



const HomePage: React.FC = () => {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] =
    useState<Category | "All">("All");

  const [cartCount, setCartCount] = useState(0);
  const [wishlist, setWishlist] = useState<Set<string>>(
    new Set()
  );

  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [slide, setSlide] = useState(0);

 
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [productError, setProductError] = useState("");

  const mainScrollRef =
    useRef<React.ElementRef<typeof ScrollView>>(null);

  const [productsY, setProductsY] = useState(0);

  const currentSlide = SLIDES[slide];

  const router = useRouter();

  
  const loadProducts = async () => {
    try {
      setLoading(true);
      setProductError("");

      const firebaseProducts = await getProducts();
      setProducts(firebaseProducts);
    } catch (error) {
      console.error("Failed to load Firebase products:", error);
      setProductError("Unable to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

const handleLogout = () => {
  Alert.alert(
    "Logout",
    "Are you sure you want to logout?",
    [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await logoutUser();
            router.replace("/login");
          } catch (error) {
            console.error("Logout error:", error);

            Alert.alert(
              "Error",
              "Unable to logout. Please try again."
            );
          }
        },
      },
    ]
  );
};

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "All" ||
        product.category === activeCategory;

      const matchesPrice =
        maxPrice === null || product.price <= maxPrice;

      const matchesSearch =
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);

      return (
        matchesCategory &&
        matchesPrice &&
        matchesSearch
      );
    });
  }, [products, search, activeCategory, maxPrice]);

  
  const newArrivals = products.slice(0, 5);

 

  const scrollToProducts = () => {
    mainScrollRef.current?.scrollTo({
      y: productsY,
      animated: true,
    });
  };

  const selectCategory = (category: Category) => {
    setActiveCategory(category);
    setSearch("");
    setMaxPrice(null);
    scrollToProducts();
  };

  const resetFilters = () => {
    setSearch("");
    setActiveCategory("All");
    setMaxPrice(null);
  };

  const toggleWishlist = (id: string) => {
    setWishlist((previous) => {
      const updated = new Set(previous);

      if (updated.has(id)) {
        updated.delete(id);
      } else {
        updated.add(id);
      }

      return updated;
    });
  };

  const addToCart = (product: Product) => {
    setCartCount((previous) => previous + 1);

    Alert.alert(
      "Added to Cart",
      `${product.name} has been added to your cart.`
    );
  };

  const changeSlide = (direction: number) => {
    setSlide(
      (previous) =>
        (previous + direction + SLIDES.length) %
        SLIDES.length
    );
  };

 

  if (loading) {
    return (
      <View style={styles.dataStateContainer}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color="#2376C9" />
        <Text style={styles.dataStateText}>
          Loading musical instruments...
        </Text>
      </View>
    );
  }

  if (productError) {
    return (
      <View style={styles.dataStateContainer}>
        <StatusBar style="dark" />
        <Text style={styles.dataErrorTitle}>
          Products could not be loaded
        </Text>
        <Text style={styles.dataStateText}>
          {productError}
        </Text>
        <Pressable
          style={styles.retryButton}
          onPress={loadProducts}
        >
          <Text style={styles.retryButtonText}>Try Again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />

      <ScrollView
        ref={mainScrollRef}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        

        <View style={styles.header}>
  <View style={styles.headerTop}>
    <View>
      <Text style={styles.logo}>🎵 MelodyMart</Text>

      <Text style={styles.logoSubtitle}>
        Discover your perfect sound
      </Text>
    </View>

    <View style={styles.headerActions}>
     <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <LogOut size={19} color="#D9534F" />
          </TouchableOpacity>

      <Pressable
        style={styles.cartButton}
        onPress={() =>
          Alert.alert(
            "Shopping Cart",
            `You have ${cartCount} item(s) in your cart.`
          )
        }
      >
        <Text style={styles.cartIcon}>🛒</Text>

        <View style={styles.cartCount}>
          <Text style={styles.cartCountText}>
            {cartCount}
          </Text>
        </View>
      </Pressable>
    </View>
  </View>

  
  <View style={styles.searchContainer}>
    <Text style={styles.searchIcon}>🔍</Text>

    <TextInput
      style={styles.searchInput}
      placeholder="Search instruments..."
      placeholderTextColor="#8793A5"
      value={search}
      onChangeText={(value) => {
        setSearch(value);
        setActiveCategory("All");
        setMaxPrice(null);
      }}
      returnKeyType="search"
    />

    {search.length > 0 && (
      <Pressable onPress={() => setSearch("")}>
        <Text style={styles.clearSearch}>✕</Text>
      </Pressable>
    )}
  </View>
</View>

    

        <View style={styles.heroContainer}>
          <View style={styles.heroCard}>
            <Text style={styles.heroTag}>
              {currentSlide.tag}
            </Text>

            <Text style={styles.heroTitle}>
              {currentSlide.title}
            </Text>

            <Text style={styles.heroDescription}>
              {currentSlide.description}
            </Text>

            <Text style={styles.heroIcon}>
              {currentSlide.icon}
            </Text>

            <Pressable
              style={styles.heroButton}
              onPress={() =>
                selectCategory(currentSlide.category)
              }
            >
              <Text style={styles.heroButtonText}>
                Shop {currentSlide.category} →
              </Text>
            </Pressable>
          </View>

          <View style={styles.sliderControls}>
            <Pressable
              style={styles.sliderArrow}
              onPress={() => changeSlide(-1)}
            >
              <Text style={styles.sliderArrowText}>‹</Text>
            </Pressable>

            <View style={styles.sliderDots}>
              {SLIDES.map((item, index) => (
                <Pressable
                  key={item.title}
                  onPress={() => setSlide(index)}
                  style={[
                    styles.sliderDot,
                    slide === index && styles.activeDot,
                  ]}
                />
              ))}
            </View>

            <Pressable
              style={styles.sliderArrow}
              onPress={() => changeSlide(1)}
            >
              <Text style={styles.sliderArrowText}>›</Text>
            </Pressable>
          </View>
        </View>

        

        <View style={styles.servicesSection}>
          <Text style={styles.sectionTitle}>
            Why Shop With Us?
          </Text>

          <View style={styles.servicesGrid}>
            {[
              {
                icon: "🚚",
                title: "Safe Delivery",
                description: "Careful instrument delivery",
              },
              {
                icon: "🛠️",
                title: "Support",
                description: "Setup and repair assistance",
              },
              {
                icon: "🎓",
                title: "Expert Advice",
                description: "Help choosing instruments",
              },
              {
                icon: "🔒",
                title: "Secure Shopping",
                description: "Simple and safe ordering",
              },
            ].map((service) => (
              <View
                key={service.title}
                style={styles.serviceCard}
              >
                <Text style={styles.serviceIcon}>
                  {service.icon}
                </Text>
                <Text style={styles.serviceTitle}>
                  {service.title}
                </Text>
                <Text style={styles.serviceDescription}>
                  {service.description}
                </Text>
              </View>
            ))}
          </View>
        </View>

        

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Shop by Category
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
          >
            {CATEGORIES.map((category) => (
              <Pressable
                key={category.name}
                style={[
                  styles.categoryCard,
                  activeCategory === category.name &&
                    styles.selectedCategory,
                ]}
                onPress={() =>
                  selectCategory(category.name)
                }
              >
                <Text style={styles.categoryIcon}>
                  {category.icon}
                </Text>

                <Text style={styles.categoryName}>
                  {category.name}
                </Text>

                <Text style={styles.categoryDescription}>
                  {category.description}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Shop by Budget
          </Text>

          <View style={styles.budgetList}>
            {BUDGETS.map((budget) => (
              <Pressable
                key={budget}
                style={[
                  styles.budgetCard,
                  maxPrice === budget &&
                    styles.selectedBudget,
                ]}
                onPress={() => {
                  setMaxPrice(budget);
                  setActiveCategory("All");
                  setSearch("");
                  scrollToProducts();
                }}
              >
                <Text style={styles.budgetLabel}>
                  Instruments up to
                </Text>

                <Text style={styles.budgetPrice}>
                  {formatPrice(budget)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            ✨ New Arrivals
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalProducts}
          >
            {newArrivals.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlist.has(product.id)}
                onWishlist={() =>
                  toggleWishlist(product.id)
                }
                onAddToCart={() => addToCart(product)}
              />
            ))}
          </ScrollView>
        </View>

        

        <View
          style={styles.productsSection}
          onLayout={(event) => {
            setProductsY(event.nativeEvent.layout.y);
          }}
        >
          <Text style={styles.sectionTitle}>
            Featured Instruments
          </Text>

          <Text style={styles.sectionSubtitle}>
            Discover instruments for your musical journey.
          </Text>

          

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterList}
          >
            <Pressable
              style={[
                styles.filterButton,
                activeCategory === "All" &&
                  styles.activeFilter,
              ]}
              onPress={() => setActiveCategory("All")}
            >
              <Text
                style={[
                  styles.filterText,
                  activeCategory === "All" &&
                    styles.activeFilterText,
                ]}
              >
                All
              </Text>
            </Pressable>

            {CATEGORIES.map((category) => (
              <Pressable
                key={category.name}
                style={[
                  styles.filterButton,
                  activeCategory === category.name &&
                    styles.activeFilter,
                ]}
                onPress={() =>
                  setActiveCategory(category.name)
                }
              >
                <Text
                  style={[
                    styles.filterText,
                    activeCategory === category.name &&
                      styles.activeFilterText,
                  ]}
                >
                  {category.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {maxPrice !== null && (
            <View style={styles.priceLimitRow}>
              <Text style={styles.priceLimitText}>
                Up to {formatPrice(maxPrice)}
              </Text>

              <Pressable
                onPress={() => setMaxPrice(null)}
              >
                <Text style={styles.removeLimit}>
                  Remove limit ✕
                </Text>
              </Pressable>
            </View>
          )}

          

          {filteredProducts.length > 0 ? (
            <View style={styles.productsGrid}>
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlist.has(product.id)}
                  onWishlist={() =>
                    toggleWishlist(product.id)
                  }
                  onAddToCart={() => addToCart(product)}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🎵</Text>
              <Text style={styles.emptyTitle}>
                No instruments found
              </Text>
              <Text style={styles.emptyDescription}>
                Try another search or category.
              </Text>

              <Pressable
                style={styles.resetButton}
                onPress={resetFilters}
              >
                <Text style={styles.resetButtonText}>
                  Clear Filters
                </Text>
              </Pressable>
            </View>
          )}
        </View>

        

        <View style={styles.newsletter}>
          <Text style={styles.newsletterIcon}>🎶</Text>

          <Text style={styles.newsletterTitle}>
            Stay in Tune!
          </Text>

          <Text style={styles.newsletterDescription}>
            Discover new arrivals, special offers and
            musical inspiration.
          </Text>
          
          <Pressable
           style={styles.heroButton}
           onPress={() => router.push("/customer-products")}
           >
           <Text style={styles.heroButtonText}>
            Explore Products
            </Text>
           </Pressable>
        </View>

        

        <View style={styles.footer}>
          <Text style={styles.footerLogo}>
            ♫ MelodyMart
          </Text>

          <Text style={styles.footerDescription}>
            Music instruments and accessories for every
            musician.
          </Text>

          <View style={styles.footerDivider} />

          <Text style={styles.footerHeading}>
            Explore
          </Text>

          <Text style={styles.footerLink}>
            Home · Categories · Products
          </Text>

          <Text style={styles.footerHeading}>
            Contact
          </Text>

          <Text style={styles.footerLink}>
            Email: info@melodymart.com
          </Text>

          <Text style={styles.footerCopyright}>
            © {new Date().getFullYear()} MelodyMart.
            All rights reserved.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default HomePage;



const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  topBar: {
    backgroundColor: "#14284D",
    paddingVertical: 9,
    paddingHorizontal: 12,
    alignItems: "center",
  },

  topBarText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },

  header: {
    backgroundColor: "#F0F6FF",
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 16,
  },

  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  
  headerActions: {
  flexDirection: "row",
  alignItems: "center",
  gap: 8,
  },

  logo: {
    color: "#14284D",
    fontSize: 25,
    fontWeight: "900",
  },

  logoSubtitle: {
    color: "#64748B",
    fontSize: 11,
    marginTop: 2,
  },

  cartButton: {
    backgroundColor: "#FFFFFF",
    padding: 11,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
  },

  cartIcon: {
    fontSize: 23,
  },

  cartCount: {
    backgroundColor: "#E87936",
    minWidth: 19,
    height: 19,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 4,
  },

  cartCountText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "bold",
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D8E4F3",
    borderRadius: 14,
    paddingHorizontal: 13,
    height: 48,
  },

  searchIcon: {
    fontSize: 17,
    marginRight: 9,
  },

  searchInput: {
    flex: 1,
    color: "#14284D",
    fontSize: 14,
  },

  clearSearch: {
    color: "#64748B",
    fontSize: 17,
    padding: 5,
  },

  heroContainer: {
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 10,
  },

  heroCard: {
    backgroundColor: "#DCEBFF",
    borderRadius: 22,
    padding: 22,
    minHeight: 285,
    overflow: "hidden",
  },

  heroTag: {
    color: "#2563A6",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
  },

  heroTitle: {
    color: "#14284D",
    fontSize: 28,
    fontWeight: "900",
    marginTop: 13,
    maxWidth: "85%",
    lineHeight: 34,
  },

  heroDescription: {
    color: "#526277",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 9,
    maxWidth: "85%",
  },

  heroIcon: {
    position: "absolute",
    right: 12,
    top: 85,
    fontSize: 85,
  },

  heroButton: {
    backgroundColor: "#14284D",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 25,
    alignSelf: "flex-start",
    marginTop: 20,
  },

  heroButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "bold",
  },

  sliderControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    gap: 20,
  },

  sliderArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#E5EEF9",
    alignItems: "center",
    justifyContent: "center",
  },

  sliderArrowText: {
    color: "#14284D",
    fontSize: 23,
    lineHeight: 26,
  },

  sliderDots: {
    flexDirection: "row",
    gap: 7,
    alignItems: "center",
  },

  sliderDot: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: "#C5D4E7",
  },

  activeDot: {
    width: 22,
    backgroundColor: "#14284D",
  },

  servicesSection: {
    paddingHorizontal: 16,
    paddingVertical: 22,
    backgroundColor: "#F8FAFD",
    marginTop: 12,
  },

  section: {
    paddingTop: 27,
    paddingBottom: 10,
  },

  sectionTitle: {
    color: "#14284D",
    fontSize: 21,
    fontWeight: "900",
    marginHorizontal: 18,
    marginBottom: 16,
  },

  servicesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  serviceCard: {
    width: "48%",
    flexGrow: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5ECF5",
    borderRadius: 15,
    padding: 13,
  },

  serviceIcon: {
    fontSize: 26,
    marginBottom: 7,
  },

  serviceTitle: {
    color: "#14284D",
    fontSize: 13,
    fontWeight: "800",
  },

  serviceDescription: {
    color: "#64748B",
    fontSize: 10,
    marginTop: 4,
    lineHeight: 15,
  },

  categoryList: {
    paddingHorizontal: 16,
    gap: 12,
    paddingBottom: 8,
  },

  categoryCard: {
    width: 125,
    backgroundColor: "#F0F6FF",
    borderRadius: 17,
    padding: 13,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E0EAF7",
  },

  selectedCategory: {
    borderColor: "#2563A6",
    borderWidth: 2,
  },

  categoryIcon: {
    fontSize: 36,
    marginBottom: 9,
  },

  categoryName: {
    color: "#14284D",
    fontSize: 13,
    fontWeight: "800",
    textAlign: "center",
  },

  categoryDescription: {
    color: "#64748B",
    fontSize: 9,
    textAlign: "center",
    marginTop: 5,
  },

  budgetList: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 10,
  },

  budgetCard: {
    flex: 1,
    backgroundColor: "#F0F6FF",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#BBD1EC",
    borderStyle: "dashed",
    alignItems: "center",
    paddingVertical: 17,
    paddingHorizontal: 5,
  },

  selectedBudget: {
    backgroundColor: "#DCEBFF",
    borderColor: "#2563A6",
    borderStyle: "solid",
  },

  budgetLabel: {
    color: "#64748B",
    fontSize: 9,
    textAlign: "center",
  },

  budgetPrice: {
    color: "#14284D",
    fontSize: 13,
    fontWeight: "900",
    marginTop: 6,
    textAlign: "center",
  },

  horizontalProducts: {
    paddingHorizontal: 16,
    gap: 13,
    paddingBottom: 8,
  },

  productCard: {
    width: 205,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2EAF4",
    borderRadius: 16,
    overflow: "hidden",
  },

  productImageContainer: {
    height: 155,
    backgroundColor: "#EAF2FC",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },

  productImage: {
    width: "100%",
    height: "100%",
  },

  productEmoji: {
    fontSize: 65,
  },

  badge: {
    position: "absolute",
    top: 10,
    left: 10,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
  },

  saleBadge: {
    backgroundColor: "#DC3545",
  },

  newBadge: {
    backgroundColor: "#15803D",
  },

  popularBadge: {
    backgroundColor: "#2563A6",
  },

  badgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "bold",
  },

  wishlistButton: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "#FFFFFF",
    width: 33,
    height: 33,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },

  wishlistText: {
    color: "#DC3545",
    fontSize: 20,
  },

  productDetails: {
    padding: 12,
  },

  productCategory: {
    color: "#2563A6",
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
  },

  productName: {
    color: "#14284D",
    fontSize: 14,
    fontWeight: "800",
    marginTop: 5,
    minHeight: 38,
  },

  priceContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 7,
    marginTop: 8,
    marginBottom: 12,
  },

  productPrice: {
    color: "#14284D",
    fontSize: 14,
    fontWeight: "900",
  },

  oldPrice: {
    color: "#94A3B8",
    fontSize: 11,
    textDecorationLine: "line-through",
  },

  addToCartButton: {
    backgroundColor: "#14284D",
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: "center",
  },

  headerNavButton: {
  backgroundColor: "#0EA5E9",
  paddingVertical: 10,
  paddingHorizontal: 18,
  borderRadius: 20,
},

headerNavText: {
  color: "#FFFFFF",
  fontSize: 14,
  fontWeight: "700",
},

  disabledButton: {
    backgroundColor: "#94A3B8",
  },

  addToCartText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },

  productsSection: {
    backgroundColor: "#F4F8FE",
    paddingTop: 28,
    paddingBottom: 25,
    paddingHorizontal: 16,
    marginTop: 25,
  },

  sectionSubtitle: {
    color: "#64748B",
    fontSize: 12,
    textAlign: "center",
    marginTop: -7,
    marginBottom: 18,
  },

  filterList: {
    gap: 8,
    paddingBottom: 17,
  },

  filterButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D8E4F3",
    borderRadius: 20,
  },

  activeFilter: {
    backgroundColor: "#14284D",
    borderColor: "#14284D",
  },

  filterText: {
    color: "#14284D",
    fontSize: 11,
    fontWeight: "700",
  },

  activeFilterText: {
    color: "#FFFFFF",
  },

  priceLimitRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },

  priceLimitText: {
    color: "#526277",
    fontSize: 11,
  },

  removeLimit: {
    color: "#2563A6",
    fontSize: 11,
    fontWeight: "700",
  },

  productsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },

  emptyContainer: {
    alignItems: "center",
    paddingVertical: 40,
  },

  emptyIcon: {
    fontSize: 45,
  },

  emptyTitle: {
    color: "#14284D",
    fontSize: 17,
    fontWeight: "800",
    marginTop: 12,
  },

  emptyDescription: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 5,
  },

  resetButton: {
    backgroundColor: "#14284D",
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginTop: 16,
  },

  resetButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 12,
  },

  newsletter: {
    backgroundColor: "#DCEBFF",
    marginHorizontal: 16,
    marginTop: 25,
    marginBottom: 25,
    padding: 24,
    borderRadius: 20,
    alignItems: "center",
  },

  newsletterIcon: {
    fontSize: 35,
  },

  newsletterTitle: {
    color: "#14284D",
    fontSize: 22,
    fontWeight: "900",
    marginTop: 8,
  },

  newsletterDescription: {
    color: "#526277",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 8,
  },

  newsletterButton: {
    backgroundColor: "#14284D",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 25,
    marginTop: 17,
  },

  newsletterButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },

  footer: {
    backgroundColor: "#14284D",
    paddingHorizontal: 22,
    paddingTop: 30,
    paddingBottom: 25,
  },

  footerLogo: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "900",
  },

  footerDescription: {
    color: "#CBD5E1",
    fontSize: 12,
    marginTop: 8,
    lineHeight: 19,
  },

  footerDivider: {
    height: 1,
    backgroundColor: "#405474",
    marginVertical: 20,
  },

  footerHeading: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    marginTop: 12,
    marginBottom: 7,
  },

  footerLink: {
    color: "#CBD5E1",
    fontSize: 12,
    marginBottom: 5,
  },

  footerCopyright: {
    color: "#AAB9CD",
    fontSize: 10,
    textAlign: "center",
    marginTop: 25,
  },

  logoutButton: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  dataStateContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  dataStateText: {
    color: "#64748B",
    fontSize: 14,
    textAlign: "center",
    marginTop: 12,
  },

  dataErrorTitle: {
    color: "#14284D",
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
  },

  retryButton: {
    backgroundColor: "#14284D",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 18,
  },

  retryButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },

});
