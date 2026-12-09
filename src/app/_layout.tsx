
import { Stack } from "expo-router";
import { CartProvider } from "../context/CartContext";
import { useNotifications } from "../hooks/useNotifications";

export default function RootLayout() {
  useNotifications();

  return (
    <CartProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="storage-test" />
      </Stack>
    </CartProvider>
  );
}
