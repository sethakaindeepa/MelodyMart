
import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";

import { useRouter } from "expo-router";
import { auth } from "../firebase/config.native";
import { useCart } from "../context/CartContext";
import { createOrder } from "../services/orderService";

const DELIVERY_FEE = 500;

export default function CheckoutScreen() {
  const router = useRouter();

  const { cartItems, cartTotal, clearCart } = useCart();

  const [customerName, setCustomerName] = useState(
    auth.currentUser?.displayName || ""
  );

  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);

  const total = cartTotal + DELIVERY_FEE;

  const formatPrice = (price: number) => {
    return `Rs. ${price.toLocaleString("en-LK")}`;
  };

  const handlePlaceOrder = async () => {
    if (!customerName.trim()) {
      Alert.alert("Required", "Please enter your name.");
      return;
    }

    if (!/^\d{10}$/.test(phone.trim())) {
      Alert.alert(
        "Invalid Phone Number",
        "Please enter a valid 10-digit phone number."
      );
      return;
    }

    if (!address.trim()) {
      Alert.alert("Required", "Please enter your delivery address.");
      return;
    }

    if (cartItems.length === 0) {
      Alert.alert("Empty Cart", "Please add products to your cart.");
      router.replace("/homepage");
      return;
    }

    try {
      setBusy(true);

      const orderId = await createOrder({
        customerName,
        phone,
        address,
        items: cartItems,
        subtotal: cartTotal,
        deliveryFee: DELIVERY_FEE,
        total,
      });

      clearCart();

      Alert.alert(
        "Order Placed Successfully!",
        `Thank you for shopping with MelodyMart.\n\nOrder ID: ${orderId}\nTotal: ${formatPrice(total)}\nPayment: Cash on Delivery`,
        [
          {
            text: "Continue Shopping",
            onPress: () => router.replace("/homepage"),
          },
        ]
      );
    } catch (error: any) {
      console.error("Order creation error:", error);

      Alert.alert(
        "Order Failed",
        error?.message || "Unable to place your order. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>← Back to Cart</Text>
        </Pressable>

        <Text style={styles.title}>Checkout</Text>
        <Text style={styles.subtitle}>
          Complete your order details
        </Text>
      </View>

      {/* Customer Details */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Delivery Information
        </Text>

        <Text style={styles.label}>Customer Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your full name"
          value={customerName}
          onChangeText={setCustomerName}
          editable={!busy}
        />

        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          style={styles.input}
          placeholder="07XXXXXXXX"
          keyboardType="phone-pad"
          maxLength={10}
          value={phone}
          onChangeText={setPhone}
          editable={!busy}
        />

        <Text style={styles.label}>Delivery Address</Text>
        <TextInput
          style={[styles.input, styles.addressInput]}
          placeholder="Enter your complete delivery address"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          value={address}
          onChangeText={setAddress}
          editable={!busy}
        />
      </View>

      {/* Payment Method */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Payment Method
        </Text>

        <View style={styles.paymentOption}>
          <View style={styles.radioOuter}>
            <View style={styles.radioInner} />
          </View>

          <View style={styles.paymentTextContainer}>
            <Text style={styles.paymentTitle}>
              Cash on Delivery
            </Text>
            <Text style={styles.paymentDescription}>
              Pay when your order arrives.
            </Text>
          </View>
        </View>
      </View>

      {/* Order Summary */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Order Summary
        </Text>

        {cartItems.map((item) => (
          <View key={item.id} style={styles.productRow}>
            <View style={styles.productInfo}>
              <Text style={styles.productName}>
                {item.name}
              </Text>
              <Text style={styles.quantity}>
                Quantity: {item.quantity}
              </Text>
            </View>

            <Text style={styles.productPrice}>
              {formatPrice(item.price * item.quantity)}
            </Text>
          </View>
        ))}

        <View style={styles.divider} />

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>
            {formatPrice(cartTotal)}
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Delivery Fee</Text>
          <Text style={styles.summaryValue}>
            {formatPrice(DELIVERY_FEE)}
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

      {/* Place Order */}
      <Pressable
        style={[
          styles.placeOrderButton,
          (busy || cartItems.length === 0) && styles.disabledButton,
        ]}
        onPress={handlePlaceOrder}
        disabled={busy || cartItems.length === 0}
      >
        {busy ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.placeOrderText}>
            Place Order • {formatPrice(total)}
          </Text>
        )}
      </Pressable>

      <Text style={styles.footerText}>
        By placing your order, you agree to purchase the
        selected products from MelodyMart.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F7FC",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 22,
    marginTop: 15,
  },
  backText: {
    color: "#2563EB",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 20,
  },
  title: {
    fontSize: 29,
    fontWeight: "bold",
    color: "#16345C",
  },
  subtitle: {
    color: "#64748B",
    fontSize: 14,
    marginTop: 6,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 18,
    marginBottom: 18,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#16345C",
    marginBottom: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#D9E2EF",
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 13,
    fontSize: 14,
    color: "#1E293B",
    backgroundColor: "#FAFCFF",
  },
  addressInput: {
    minHeight: 100,
  },
  paymentOption: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0F7FF",
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  radioOuter: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "#2563EB",
  },
  paymentTextContainer: {
    flex: 1,
  },
  paymentTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#1E3A5F",
  },
  paymentDescription: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
  },
  productRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  productInfo: {
    flex: 1,
    paddingRight: 10,
  },
  productName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
  },
  quantity: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 4,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E3A5F",
  },
  divider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 13,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 7,
  },
  summaryLabel: {
    color: "#64748B",
    fontSize: 14,
  },
  summaryValue: {
    color: "#334155",
    fontSize: 14,
    fontWeight: "600",
  },
  totalLabel: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#16345C",
  },
  totalValue: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#2563EB",
  },
  placeOrderButton: {
    backgroundColor: "#2563EB",
    borderRadius: 12,
    padding: 17,
    alignItems: "center",
    marginTop: 5,
  },
  disabledButton: {
    opacity: 0.5,
  },
  placeOrderText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  footerText: {
    textAlign: "center",
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 15,
    lineHeight: 19,
  },
});
