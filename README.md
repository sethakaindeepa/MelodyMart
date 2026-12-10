# MelodyMart

A mobile musical-instrument shopping application built with **React Native**, **Expo**, and **TypeScript**. MelodyMart provides separate customer and administrator workflows, with Firebase for authentication and application data, Supabase Storage for product images, and Expo Push Notifications for order updates.

## Features

### Customer
- Register and sign in with email and password.
- Browse musical instruments by category.
- View product information and availability.
- Add products to a shopping cart and update quantities.
- Place orders using Cash on Delivery.
- View personal order history and current order status.
- Register an Expo push token to receive order-status notifications.

### Administrator
- Access administrator screens using an account with the `ADMIN` role.
- Create, view, update, and delete products.
- View customer accounts.
- View and filter customer orders.
- Update order statuses.
- View sales summaries based on order data.

> Feature descriptions reflect the source files supplied with this repository. Confirm the current UI and Firebase rules before treating this list as a production feature guarantee.

## Technology stack

| Technology | Use in this project |
|---|---|
| React Native | Native mobile UI |
| Expo SDK | Development and native build tooling |
| TypeScript | Application language |
| Expo Router | File-based navigation |
| Firebase Authentication | Email/password authentication |
| Cloud Firestore | User, product, and order documents |
| Supabase Storage | Product image file storage |
| Supabase Edge Functions | Server-side order-notification request handling |
| Expo Notifications | Device push-token registration and notification handling |
| AsyncStorage | React Native Firebase Auth persistence |

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the system overview, layers, and notification flow.

## Repository layout

```text
.
├── src/
│   ├── app/             # Expo Router screens and routes
│   ├── components/      # Reusable UI and feature components
│   ├── context/         # Shared React context (shopping cart)
│   ├── firebase/        # Firebase client initialization
│   ├── hooks/           # React hooks (including notification listeners)
│   ├── services/        # Authentication, products, orders, etc.
│   └── supabase/        # Supabase client and storage helpers
├── supabase/
│   └── functions/
│       └── send-order-notification/
├── assets/
├── docs/
└── README.md
```

## Getting started

### Prerequisites

- Node.js (use a currently supported LTS release).
- npm.
- Android Studio/emulator or a physical Android device for Android testing.
- An Expo account and EAS CLI for cloud builds.
- Firebase project configured for Authentication and Cloud Firestore.
- Supabase project with the `melodymart-assets` Storage bucket.
- Supabase CLI and Deno for working with the Edge Function.

### Install dependencies

```bash
git clone <YOUR_REPOSITORY_URL>
cd <YOUR_PROJECT_DIRECTORY>
npm install
```

### Configure Firebase

The current native and web Firebase client configuration is defined in:

- `src/firebase/config.native.ts`
- `src/firebase/config.web.ts`

Configure these files for your own Firebase project before running the app. Enable Email/Password sign-in in Firebase Authentication and create a Cloud Firestore database.

For Android builds, `app.json` references `google-services.json`. Obtain the file from your own Firebase project and place it at the project root. Do not use another project's configuration file.

### Configure Supabase

The Supabase client reads these environment variables:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Create a Storage bucket named `melodymart-assets`. The image upload code requests a public URL for uploaded product images, so configure the bucket's access policy intentionally. Do not put a Supabase `service_role` key in the mobile application.

### Configure the order-notification Edge Function

The function is located at:

```text
supabase/functions/send-order-notification/index.ts
```

It expects the `FIREBASE_WEB_API_KEY` Supabase Function secret. Set the secret in your own Supabase project:

```bash
npx supabase secrets set FIREBASE_WEB_API_KEY=your_firebase_web_api_key
```

Link and deploy the function using your own Supabase project:

```bash
npx supabase login
npx supabase link --project-ref YOUR_SUPABASE_PROJECT_REF
npx supabase functions deploy send-order-notification
```

The mobile app sends a Firebase ID token in the `x-firebase-token` header when invoking the function. The function checks the Firebase identity and verifies that the caller's Firestore user profile has the `ADMIN` role before processing the request.

### Run the application

```bash
npx expo start
```

Other package scripts:

```bash
npm run android
npm run ios
npm run web
npm run lint
```

Push notifications should be tested on a physical device with a suitable Expo development/standalone build. A simulator or Expo Go may not provide the same notification behavior as the configured native build.

## Main application routes

| Route | Purpose |
|---|---|
| `/` | Application entry route |
| `/login` | Sign-in |
| `/register` | Customer registration |
| `/homepage` | Customer home screen |
| `/customer-products` | Customer product browsing |
| `/cart` | Shopping cart |
| `/checkout` | Order checkout |
| `/my-orders` | Customer order history |
| `/admin` | Administrator dashboard |
| `/admin/products` | Product management |
| `/admin/customers` | Customer management |
| `/admin/orders` | Order management |
| `/admin/reports` | Sales report |

Routes are implemented under `src/app/` using Expo Router.

## Order statuses

The order service defines these statuses:

- `PENDING`
- `PROCESSING`
- `SHIPPED`
- `DELIVERED`
- `CANCELLED`

The sales report calculates revenue and products sold from orders whose status is `DELIVERED`.

## Documentation

- [System architecture](docs/ARCHITECTURE.md)
- [Database structure](docs/DATABASE.md)
- [Authentication and roles](docs/AUTHENTICATION.md)
- [Services and integrations](docs/API-AND-SERVICES.md)
- [Push notifications](docs/NOTIFICATIONS.md)
- [Installation guide](docs/INSTALLATION.md)
- [User guide](docs/USER-GUIDE.md)

## Security notes

- Never commit service-account JSON files, private keys, Supabase `service_role` keys, or real `.env` files.
- The `EXPO_PUBLIC_` Supabase variables are client-side configuration and are bundled into the app; use the publishable key only.
- Firebase client API keys are not admin credentials, but should be restricted using the appropriate Google/Firebase API and application restrictions.
- Enforce authorization with Firestore Security Rules and Supabase Storage policies. Hiding an admin screen in the UI is not an authorization control.
- Review `.gitignore` before pushing the project. Keep generated local Supabase metadata out of the public repository.

## License

See [LICENSE](LICENSE).
