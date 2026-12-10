# Database Documentation

## 1. Overview

MelodyMart uses Cloud Firestore as its application database. Product image files are stored separately in the Supabase Storage bucket `melodymart-assets`; the corresponding image URL is stored in a Firestore product document.

The source code references these Firestore collections:

- `users`
- `products`
- `orders`

The field descriptions below are based on the client-side service code and components. Firestore documents may contain additional fields created elsewhere in the application or manually in the Firebase Console.

## 2. Collection: `users`

Document ID: Firebase Authentication UID.

| Field | Type | Description |
|---|---|---|
| `uid` | string | Firebase user UID |
| `name` | string | User's display name |
| `email` | string | User email address |
| `role` | string | `ADMIN` or `CUSTOMER` |
| `createdAt` | Firestore Timestamp | Profile creation time |
| `expoPushTokens` | array of strings | Expo push tokens registered for the user |
| `notificationUpdatedAt` | Firestore Timestamp | Last push-token registration update |

`createdAt` is written when a customer registers. `expoPushTokens` and `notificationUpdatedAt` are written when push notification registration succeeds.

The `customerService` queries `users` where `role == "CUSTOMER"`.

## 3. Collection: `products`

Document ID: Firestore-generated document ID.

| Field | Type | Description |
|---|---|---|
| `name` | string | Product name |
| `description` | string (optional) | Product description |
| `category` | string | `Guitars`, `Keyboards`, `Drums`, `Strings`, `Wind`, or `Accessories` |
| `price` | number | Current product price |
| `oldPrice` | number (optional) | Previous/display price |
| `badge` | string (optional) | `New`, `Sale`, or `Popular` |
| `inStock` | boolean | Product availability |
| `imageUrl` | string (optional) | Public Supabase Storage image URL |
| `createdAt` | Firestore Timestamp | Product creation time |
| `updatedAt` | Firestore Timestamp | Last product update time |

`productService.ts` orders product retrieval by `createdAt` descending. Create and update operations write server timestamps.

## 4. Collection: `orders`

Document ID: Firestore-generated document ID.

| Field | Type | Description |
|---|---|---|
| `customerId` | string | Firebase UID of the customer |
| `customerName` | string | Customer name used for the order |
| `customerEmail` | string | Customer email |
| `phone` | string | Delivery contact number |
| `address` | string | Delivery address |
| `items` | array of objects | Products included in the order |
| `subtotal` | number | Items subtotal |
| `deliveryFee` | number | Delivery charge |
| `total` | number | Final order total |
| `paymentMethod` | string | Currently set to `CASH_ON_DELIVERY` |
| `status` | string | Current order status |
| `createdAt` | Firestore Timestamp | Order creation time |
| `updatedAt` | Firestore Timestamp | Last status/update time |

Each object in `items` contains:

| Field | Type | Description |
|---|---|---|
| `productId` | string | Product document ID |
| `name` | string | Product name captured at order time |
| `price` | number | Unit price captured at order time |
| `quantity` | number | Quantity ordered |
| `imageUrl` | string | Product image URL, or empty string |
| `category` | string | Product category |

### Order status values

The `OrderStatus` type in `orderService.ts` defines:

- `PENDING`
- `PROCESSING`
- `SHIPPED`
- `DELIVERED`
- `CANCELLED`

The sales report counts revenue and products sold from delivered orders.

## 5. Relationships

```mermaid
erDiagram
    USERS ||--o{ ORDERS : places
    ORDERS }o--o{ PRODUCTS : contains

    USERS {
      string uid PK
      string name
      string email
      string role
      array expoPushTokens
    }

    PRODUCTS {
      string id PK
      string name
      string category
      number price
      boolean inStock
      string imageUrl
    }

    ORDERS {
      string id PK
      string customerId FK
      string customerName
      number subtotal
      number deliveryFee
      number total
      string paymentMethod
      string status
    }
```

The order document stores a snapshot of each ordered item's name, price, category, image URL, and quantity. The `customerId` field links an order to the customer's UID.

## 6. Supabase Storage

| Property | Value |
|---|---|
| Storage provider | Supabase Storage |
| Bucket | `melodymart-assets` |
| Object path pattern | `products/<generated-file-name>` |
| Stored in Firestore | Public image URL in `products.imageUrl` |

The application uses the Supabase Storage client to upload image bytes and retrieve a public URL.

## 7. Data access and security

The supplied ZIP does not include the Firestore Security Rules or Supabase Storage policies. Consequently, this document cannot confirm the deployed access permissions.

Before deployment, verify that:

- Customers can read only the data they are allowed to access.
- Customers cannot grant themselves the `ADMIN` role.
- Only authorized administrators can create, update, or delete products.
- Customers can create and read only their own orders, as appropriate to the workflow.
- Only administrators can read all customer orders and update order statuses.
- Storage upload permissions are restricted to authorized users.
- Public image access is intentional if `getPublicUrl()` is used.

Do not rely on client-side role checks alone; enforce permissions in backend security rules and policies.
