# User Guide

This guide describes the customer and administrator workflows represented in the supplied MelodyMart source code.

## 1. Customer workflow

### Register

1. Open the application.
2. Navigate to the registration screen.
3. Enter a name, email address, and password.
4. Submit the registration form.
5. The app creates a Firebase Authentication account and a Firestore user profile with the `CUSTOMER` role.

### Sign in

1. Open the login screen.
2. Enter the registered email and password.
3. Submit the form.
4. The app verifies the Firebase account and reads the associated Firestore profile.
5. Customer accounts attempt to register for push notifications.

### Browse products

1. Open the customer home or product browsing screen.
2. Browse the available musical instrument categories.
3. View product name, category, price, availability, and image when available.
4. Add an available product to the cart.

### Manage cart

1. Open the cart screen.
2. Review selected products and quantities.
3. Update quantities or remove products.
4. Continue to checkout when ready.

The supplied `CartContext` stores cart state in memory; cart contents are not persisted by that context across an application restart.

### Place an order

1. Continue to checkout.
2. Enter the customer name, a 10-digit phone number, and delivery address.
3. Review subtotal, delivery fee, and total.
4. Select the implemented payment option: Cash on Delivery.
5. Place the order.
6. On success, the app creates a Firestore order with status `PENDING` and clears the cart.

### View orders

1. Open **My Orders**.
2. Review previous orders and their current statuses.
3. Use the refresh action to retrieve the latest order data.

## 2. Administrator workflow

Administrator access requires a Firebase user profile with `role: "ADMIN"`.

### Product management

1. Sign in with an administrator account.
2. Open the product management screen.
3. Create a product or select an existing product to update or delete.
4. When adding an image, select an image for upload to Supabase Storage.
5. Save the product details to Firestore.

### Customer management

1. Open the customer management screen.
2. The app queries the `users` collection for documents with `role == "CUSTOMER"`.
3. Review the customer information shown by the screen.

### Order management

1. Open the order management screen.
2. Review, search, or filter orders.
3. Select an order and choose a new status.
4. The app updates the Firestore order.
5. The app then attempts to send a push notification to the customer's registered Expo token.

Available statuses: `PENDING`, `PROCESSING`, `SHIPPED`, `DELIVERED`, and `CANCELLED`.

### Sales report

1. Open the sales report screen.
2. Review order counts and sales metrics.
3. Revenue and products sold are calculated from delivered orders.
4. Use refresh to reload the order data.

## 3. Notification behavior

Customers must grant notification permission and have a valid Expo push token stored in their Firestore profile. When a notification is tapped, the supplied app listener navigates to **My Orders**.
