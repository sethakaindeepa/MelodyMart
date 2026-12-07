
import React from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useCart } from "../context/CartContext";

const formatPrice = (price: number) =>
  `Rs. ${price.toLocaleString("en-LK")}`;

export default function Cart() {
  const router = useRouter();

  const {
    cartItems,
    cartCount,
    cartTotal,
    removeFromCart,
    updateQuantity,
  } = useCart();

  const deliveryFee = 500;
  const total = cartTotal + deliveryFee;

  const handleRemove = (id: string, name: string) => {
    Alert.alert(
      "Remove Product",
      `Remove ${name} from your cart?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => removeFromCart(id),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>

        <Text style={styles.title}>My Cart</Text>
        <Text style={styles.count}>{cartCount} items</Text>
      </View>

      {cartItems.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptyText}>
            Add some musical instruments to get started.
          </Text>

          <Pressable
            style={styles.primaryButton}
            onPress={() => router.replace("/homepage")}
          >
            <Text style={styles.primaryButtonText}>
              Continue Shopping
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView
            style={styles.list}
            showsVerticalScrollIndicator={false}
          >
            {cartItems.map((item) => (
              <View key={item.id} style={styles.item}>
                {item.imageUrl ? (
                  <Image
                    source={{ uri: item.imageUrl }}
                    style={styles.image}
                  />
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <Text style={styles.placeholderIcon}>🎵</Text>
                  </View>
                )}

                <View style={styles.details}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.category}>
                    {item.category}
                  </Text>
                  <Text style={styles.price}>
                    {formatPrice(item.price)}
                  </Text>

                  <View style={styles.quantityRow}>
                    <Pressable
                      style={styles.quantityButton}
                      onPress={() =>
                        updateQuantity(
                          item.id,
                          item.quantity - 1
                        )
                      }
                    >
                      <Text style={styles.quantityText}>−</Text>
                    </Pressable>

                    <Text style={styles.quantity}>
                      {item.quantity}
                    </Text>

                    <Pressable
                      style={styles.quantityButton}
                      onPress={() =>
                        updateQuantity(
                          item.id,
                          item.quantity + 1
                        )
                      }
                    >
                      <Text style={styles.quantityText}>+</Text>
                    </Pressable>
                  </View>
                </View>

                <View style={styles.itemRight}>
                  <Text style={styles.lineTotal}>
                    {formatPrice(item.price * item.quantity)}
                  </Text>

                  <Pressable
                    onPress={() =>
                      handleRemove(item.id, item.name)
                    }
                  >
                    <Text style={styles.remove}>Remove</Text>
                  </Pressable>
                </View>
              </View>
            ))}

            <View style={styles.summary}>
              <Text style={styles.summaryTitle}>
                Order Summary
              </Text>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryText}>Subtotal</Text>
                <Text style={styles.summaryValue}>
                  {formatPrice(cartTotal)}
                </Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryText}>Delivery Fee</Text>
                <Text style={styles.summaryValue}>
                  {formatPrice(deliveryFee)}
                </Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>
                  {formatPrice(total)}
                </Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.bottom}>
            <Pressable
              style={styles.checkoutButton}
              onPress={() => router.push("/checkout")}
            >
              <Text style={styles.checkoutText}>
                Proceed to Checkout
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F8FE" },
  header: {
    backgroundColor: "#14284D",
    padding: 20,
    paddingTop: 45,
  },
  back: { color: "#DCEBFF", fontSize: 15 },
  title: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "900",
    marginTop: 15,
  },
  count: { color: "#CBD5E1", marginTop: 5 },
  list: { flex: 1, padding: 15 },
  item: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 12,
    marginBottom: 12,
    flexDirection: "row",
    gap: 10,
  },
  image: { width: 85, height: 95, borderRadius: 10 },
  imagePlaceholder: {
    width: 85,
    height: 95,
    borderRadius: 10,
    backgroundColor: "#EAF2FC",
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderIcon: { fontSize: 35 },
  details: { flex: 1 },
  name: { color: "#14284D", fontWeight: "800", fontSize: 14 },
  category: { color: "#64748B", fontSize: 11, marginTop: 4 },
  price: {
    color: "#2376C9",
    fontWeight: "800",
    marginTop: 7,
  },
  quantityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 9,
  },
  quantityButton: {
    width: 27,
    height: 27,
    backgroundColor: "#EAF2FC",
    borderRadius: 7,
    justifyContent: "center",
    alignItems: "center",
  },
  quantityText: { color: "#14284D", fontSize: 18 },
  quantity: { color: "#14284D", fontWeight: "800" },
  itemRight: { alignItems: "flex-end", justifyContent: "space-between" },
  lineTotal: { color: "#14284D", fontWeight: "800", fontSize: 12 },
  remove: { color: "#DC3545", fontSize: 11 },
  summary: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 17,
    marginTop: 10,
    marginBottom: 20,
  },
  summaryTitle: {
    color: "#14284D",
    fontSize: 17,
    fontWeight: "900",
    marginBottom: 15,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 7,
  },
  summaryText: { color: "#64748B" },
  summaryValue: { color: "#14284D", fontWeight: "700" },
  divider: { height: 1, backgroundColor: "#E2E8F0", marginVertical: 10 },
  totalLabel: { color: "#14284D", fontWeight: "900", fontSize: 16 },
  totalValue: { color: "#2376C9", fontWeight: "900", fontSize: 17 },
  bottom: { padding: 15, backgroundColor: "#FFFFFF" },
  checkoutButton: {
    backgroundColor: "#14284D",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  checkoutText: { color: "#FFFFFF", fontWeight: "900" },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
  },
  emptyIcon: { fontSize: 65 },
  emptyTitle: {
    color: "#14284D",
    fontSize: 21,
    fontWeight: "900",
    marginTop: 15,
  },
  emptyText: {
    color: "#64748B",
    textAlign: "center",
    marginTop: 8,
  },
  primaryButton: {
    backgroundColor: "#14284D",
    padding: 14,
    borderRadius: 10,
    marginTop: 20,
  },
  primaryButtonText: { color: "#FFFFFF", fontWeight: "800" },
});
