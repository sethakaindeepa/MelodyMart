# Push Notifications

## 1. Overview

MelodyMart uses `expo-notifications` to register customer devices for Expo push notifications. When an administrator changes an order status, the app updates Firestore and then invokes the Supabase Edge Function `send-order-notification`.

## 2. Components

| Component | Responsibility |
|---|---|
| `src/services/notificationService.ts` | Requests permission, obtains Expo push token, saves token to Firestore |
| `src/hooks/useNotifications.ts` | Listens for incoming notifications and notification taps |
| `src/services/orderService.ts` | Updates the order and invokes the Edge Function |
| `supabase/functions/send-order-notification/index.ts` | Verifies administrator identity and sends Expo push request |
| Expo Push API | Delivers the push message to the registered device token |

## 3. Registering a device

During customer login, `loginUser()` calls `registerForPushNotifications()`.

The registration function:

1. Requires a signed-in Firebase user.
2. Requires a physical device.
3. Sets up the Android `default` notification channel.
4. Requests notification permission if permission has not already been granted.
5. Reads the EAS project ID from the Expo configuration.
6. Calls `getExpoPushTokenAsync({ projectId })`.
7. Saves the returned token in the user's `expoPushTokens` array in Firestore.

If permission is denied, the function returns `null`. Registration errors are logged.

## 4. Updating an order and sending a notification

When an administrator selects a different status, `updateOrderStatus()` first updates the Firestore order document. It then invokes `send-order-notification` with a request body containing:

```json
{
  "orderId": "FIRESTORE_ORDER_DOCUMENT_ID",
  "status": "SHIPPED"
}
```

The request also includes the current Firebase ID token in the `x-firebase-token` header.

The Edge Function:

1. Requires an HTTP `POST` request.
2. Reads the Firebase ID token from `x-firebase-token`.
3. Verifies the token using Firebase Identity Toolkit and the configured Firebase Web API key.
4. Reads the user's Firestore profile and checks that the role is `ADMIN`.
5. Validates the order ID and status.
6. Reads the order and checks that its stored status matches the request.
7. Finds the customer's user profile and registered Expo push tokens.
8. Sends a message to the Expo Push API.

Supported status messages:

| Status | Notification body |
|---|---|
| `PENDING` | Your order has been received! |
| `PROCESSING` | Your order is being prepared. |
| `SHIPPED` | Your order has been shipped! |
| `DELIVERED` | Your order has been delivered. |
| `CANCELLED` | Your order has been cancelled. |

## 5. Handling notifications in the app

The root layout calls `useNotifications()`.

- When a notification is received, its content is logged.
- When the user taps a notification containing an `orderId`, the app navigates to `/my-orders`.

The supplied hook does not implement a separate in-app notification inbox.

## 6. Edge Function configuration

The function reads this Supabase Function secret:

```text
FIREBASE_WEB_API_KEY
```

Set it in your own Supabase project:

```bash
npx supabase secrets set FIREBASE_WEB_API_KEY=your_firebase_web_api_key
```

Deploy the function:

```bash
npx supabase functions deploy send-order-notification
```

The function source currently contains the Firebase project ID as a constant. If deploying to another Firebase project, update that value and configure the function secret for the same Firebase project.

## 7. Troubleshooting checklist

If an order status changes but the customer does not receive a push notification, check:

- The customer is signed in on a physical device.
- Notification permission is granted.
- The customer profile exists at `users/{uid}`.
- The `expoPushTokens` field contains a valid `ExponentPushToken[...]` token.
- The EAS project ID is configured correctly.
- The administrator's Firestore profile has `role: "ADMIN"`.
- The Edge Function is deployed to the expected Supabase project.
- The `FIREBASE_WEB_API_KEY` secret matches the Firebase project.
- The Edge Function can read the relevant order and customer documents using the supplied Firebase token.
- The Expo Push API response contains successful ticket results.

The client service intentionally treats notification failure separately from the Firestore status update. Check Edge Function logs and Expo push ticket responses when diagnosing delivery failures.

## 8. Testing notes

Test on a physical device using a development or standalone build configured for push notifications. Confirm that the token is stored in Firestore before testing an administrator status change.
