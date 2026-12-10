# System Architecture

## 1. Purpose

This document describes the architecture visible in the MelodyMart source code. MelodyMart is a React Native mobile application built with Expo and TypeScript. It uses Firebase client services for authentication and Firestore data, Supabase Storage for product images, and a Supabase Edge Function to process administrator-triggered order notifications.

## 2. System context

```mermaid
flowchart TB
    subgraph Mobile["MelodyMart mobile application"]
      UI["Expo Router screens"]
      Components["React Native components"]
      Context["CartContext"]
      Services["Application service modules"]
      Hooks["Notification hook"]
      UI --> Components
      Components --> Context
      Components --> Services
      Hooks --> Notifications["Expo Notifications SDK"]
    end

    Services --> Auth["Firebase Authentication"]
    Services --> DB["Cloud Firestore"]
    Services --> Storage["Supabase Storage"]
    Services --> Edge["Supabase Edge Function"]
    Edge --> FirebaseIdentity["Firebase Identity Toolkit"]
    Edge --> FirestoreREST["Firestore REST API"]
    Edge --> ExpoPush["Expo Push API"]
    ExpoPush --> Device["Customer device"]
```

## 3. Application layers

### 3.1 Presentation and navigation

The presentation layer is implemented with React Native components and route files under `src/app/`. Expo Router provides file-based navigation.

Examples of route files include:

- `src/app/login.tsx`
- `src/app/register.tsx`
- `src/app/homepage.tsx`
- `src/app/customer-products.tsx`
- `src/app/cart.tsx`
- `src/app/checkout.tsx`
- `src/app/my-orders.tsx`
- `src/app/admin/products.tsx`
- `src/app/admin/customers.tsx`
- `src/app/admin/orders.tsx`
- `src/app/admin/reports.tsx`

Feature UI is separated into reusable components under `src/components/`.

### 3.2 Shared client state

`src/context/CartContext.tsx` provides cart state to the component tree. It exposes:

- `cartItems`
- `cartCount`
- `cartTotal`
- `addToCart`
- `removeFromCart`
- `updateQuantity`
- `clearCart`

The cart is held in React state in the running app. The supplied implementation does not persist cart contents to Firestore or AsyncStorage.

### 3.3 Service layer

Backend operations are grouped into modules under `src/services/`.

| Module | Responsibility |
|---|---|
| `authService.ts` | Registration, login, logout, profile creation, push-token registration trigger |
| `productService.ts` | Firestore product CRUD and product retrieval |
| `customerService.ts` | Query customer profiles |
| `orderService.ts` | Create orders, retrieve orders, update order status, invoke notification function |
| `dashboardService.ts` | Calculate dashboard totals from Firestore collections |
| `notificationService.ts` | Request notification permission and save Expo push tokens |
| `imageService.ts` | Upload selected product images to Supabase Storage |

### 3.4 Cloud services

**Firebase Authentication** handles email/password identity.

**Cloud Firestore** stores user profiles, products, and orders.

**Supabase Storage** stores product image objects in the `melodymart-assets` bucket. Product records store the resulting image URL.

**Supabase Edge Functions** hosts the `send-order-notification` function.

**Expo Push Notification service** receives push messages from the Edge Function and routes them to registered device tokens.

## 4. Authentication and role flow

```mermaid
flowchart TD
    Start["User opens app"] --> Login["Enter email and password"]
    Login --> FirebaseAuth["Firebase email/password sign-in"]
    FirebaseAuth --> Profile["Read users/{uid} from Firestore"]
    Profile --> Exists{"Profile exists and role valid?"}
    Exists -- No --> Reject["Sign out and show error"]
    Exists -- Yes --> Role{"Role"}
    Role -- CUSTOMER --> RegisterToken["Register push token"]
    RegisterToken --> CustomerHome["Customer screens"]
    Role -- ADMIN --> AdminHome["Admin screens"]
```

New registrations create a Firebase Authentication account and a matching `users/{uid}` Firestore document with the `CUSTOMER` role. Administrator profiles must be provisioned with the appropriate role through a trusted administrative process.

## 5. Order creation and status update

### Order creation

1. The customer adds products to the in-memory cart.
2. Checkout collects the customer's name, phone number, and delivery address.
3. `createOrder()` checks that a Firebase user is signed in and the cart is not empty.
4. The service writes an order document to the Firestore `orders` collection.
5. The order starts with status `PENDING` and payment method `CASH_ON_DELIVERY`.
6. The cart is cleared after successful order creation.

### Order status update and notification

```mermaid
sequenceDiagram
    actor Admin
    participant App as Admin mobile UI
    participant Service as orderService
    participant DB as Firestore
    participant Function as Supabase Edge Function
    participant Expo as Expo Push API
    actor Customer

    Admin->>App: Select a new order status
    App->>Service: updateOrderStatus(orderId, status)
    Service->>DB: Read order and update status
    DB-->>Service: Update succeeds
    Service->>Function: Invoke function with orderId, status and Firebase ID token
    Function->>Function: Verify Firebase identity and ADMIN role
    Function->>DB: Read order and customer token data
    Function->>Expo: Send push message to customer's Expo token(s)
    Expo-->>Customer: Deliver push notification
    Service-->>App: Return notification result
```

The order update is written before the notification request is made. The service catches notification invocation failures and returns a result indicating that the notification was not sent; therefore, a successful order status update does not by itself guarantee successful push delivery.

## 6. Product image flow

```mermaid
flowchart LR
    Admin["Administrator selects image"] --> Picker["Image picker asset"]
    Picker --> Upload["imageService uploads file bytes"]
    Upload --> Bucket["Supabase Storage: melodymart-assets"]
    Bucket --> URL["Public image URL"]
    URL --> ProductDoc["Firestore product document: imageUrl"]
    ProductDoc --> Customer["Customer product UI displays image"]
```

The image helper creates a unique object path under `products/`, uploads the image bytes, and obtains a public URL. The product record can store this URL in its `imageUrl` field.

## 7. Important implementation boundaries

- The mobile application uses Firebase client SDK calls; it does not include a separate custom REST API server.
- The Supabase Edge Function is used for order notification processing.
- Product image binary files are stored in Supabase Storage, not in Firestore.
- The cart context is in-memory state in the supplied implementation.
- `useNotifications()` registers notification-received and notification-response listeners in the root layout. Tapping a notification containing an `orderId` navigates to `/my-orders`.
- The customer order screen retrieves orders when it loads and offers manual refresh; the supplied code does not show a Firestore real-time listener for order status.

## 8. Related documentation

- [Database structure](DATABASE.md)
- [Authentication and roles](AUTHENTICATION.md)
- [Services and integrations](API-AND-SERVICES.md)
- [Push notifications](NOTIFICATIONS.md)
