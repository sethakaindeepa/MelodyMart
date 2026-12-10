# Application Services and Integrations

## 1. Overview

MelodyMart uses Firebase client SDKs for authentication and Firestore operations. Supabase is used for product image storage and for hosting the Edge Function that processes order notifications.

The project does not contain a separate Express or custom REST API server in the supplied source tree.

## 2. Service modules

| File | Main exported operations / responsibility |
|---|---|
| `src/services/authService.ts` | `registerUser`, `loginUser`, `logoutUser` |
| `src/services/productService.ts` | `getProducts`, `getProductById`, `createProduct`, `updateProduct`, `deleteProduct` |
| `src/services/customerService.ts` | `getCustomers` |
| `src/services/orderService.ts` | `createOrder`, `getCustomerOrders`, `getAllOrders`, `updateOrderStatus` |
| `src/services/dashboardService.ts` | `getDashboardStats` |
| `src/services/notificationService.ts` | `registerForPushNotifications` |
| `src/services/imageService.ts` | `uploadProductImage` |

## 3. Product service

`productService.ts` manages the `products` Firestore collection.

- `getProducts()` returns products ordered by `createdAt` descending.
- `getProductById(id)` returns a product or `null` if it does not exist.
- `createProduct(product)` creates a product and writes `createdAt` and `updatedAt`.
- `updateProduct(id, product)` updates supplied fields and `updatedAt`.
- `deleteProduct(id)` deletes the product document.

## 4. Order service

`orderService.ts` manages customer order creation and retrieval.

### Create order

`createOrder(orderData)` requires a signed-in Firebase user and at least one cart item. It writes the customer's UID, contact and delivery information, item snapshots, totals, `CASH_ON_DELIVERY`, `PENDING`, and server timestamps.

### Retrieve orders

- `getCustomerOrders()` queries orders where `customerId` matches the current Firebase UID, newest first.
- `getAllOrders()` retrieves all orders newest first. This operation should be protected by Firestore Security Rules for administrator access.

### Update order status

`updateOrderStatus(orderId, status)`:

1. Requires a signed-in Firebase user.
2. Reads the target order and skips if the requested status is already set.
3. Updates `status` and `updatedAt` in Firestore.
4. Gets the current Firebase ID token.
5. Invokes the Supabase Edge Function `send-order-notification` with `orderId`, `status`, and the `x-firebase-token` header.
6. Returns a notification result. Notification errors are logged and returned as a non-sent result; the Firestore update has already happened.

## 5. Supabase Storage integration

The Supabase client is initialized in `src/supabase/config.ts` using:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

`src/services/imageService.ts` reads the selected image bytes, creates a unique path under `products/`, uploads the file to `melodymart-assets`, and returns the public URL.

The older helper in `src/supabase/storageService.ts` also uploads an image from a URI. Check which helper is used by the current product form before removing or maintaining either implementation.

## 6. Dashboard and reports

`dashboardService.ts` retrieves product, order, and user collections and calculates:

- Total products
- Total orders
- Total customers (profiles with role `CUSTOMER`)
- Revenue from orders with status `DELIVERED`

`SalesReport.tsx` also calculates delivered, pending, and cancelled order counts, total delivered revenue, and the number of products sold in delivered orders.

## 7. Environment configuration

The Supabase client expects the following public client configuration:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Expo public environment variables are embedded in the client bundle. Use only the Supabase publishable/anon key here. Never use a Supabase `service_role` key in the mobile app.

The Firebase client configuration is currently defined in `src/firebase/config.native.ts` and `src/firebase/config.web.ts`. Replace the sample project's client configuration with your own project's values before using the project elsewhere.
