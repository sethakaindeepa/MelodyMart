# Authentication and Authorization

## 1. Overview

MelodyMart uses Firebase Authentication with the email/password provider. A corresponding Firestore profile is stored in the `users` collection using the Firebase Authentication UID as the document ID.

The application recognizes two role values:

- `CUSTOMER`
- `ADMIN`

The implementation is in `src/services/authService.ts`.

## 2. Customer registration

`registerUser(name, email, password)` performs the following operations:

1. Creates a Firebase Authentication account using the supplied email and password.
2. Updates the Firebase user's `displayName`.
3. Creates `users/{uid}` in Firestore.
4. Stores `uid`, trimmed name, normalized email, `role: "CUSTOMER"`, and `createdAt: serverTimestamp()`.

New registrations are assigned the `CUSTOMER` role by the service.

## 3. Login

`loginUser(email, password)`:

1. Signs in through Firebase Authentication.
2. Reads the matching `users/{uid}` profile.
3. Signs out if the Firestore profile does not exist.
4. Signs out if the profile role is not `ADMIN` or `CUSTOMER`.
5. Attempts to register push notifications for customer accounts.
6. Returns the user's UID, name, email, and role.

Push-token registration errors are caught and logged so that a customer login can still return successfully.

## 4. Logout

`logoutUser()` calls Firebase Authentication's `signOut()` method.

## 5. Role provisioning

Customer registration creates a `CUSTOMER` profile. Administrator access requires a profile whose `role` field is `ADMIN`.

Create or promote administrator accounts only through a trusted process, such as a controlled Firebase Console operation or a protected administrative backend. Do not expose an admin-role selector in public customer registration.

## 6. Push token registration

After a customer signs in, `registerForPushNotifications()`:

1. Checks that the app is running on a physical device.
2. Configures the Android default notification channel.
3. Checks and requests notification permission.
4. Reads the EAS project ID from Expo configuration.
5. Gets an Expo push token.
6. Adds the token to `users/{uid}.expoPushTokens` using Firestore `arrayUnion`.
7. Updates `notificationUpdatedAt`.

See [NOTIFICATIONS.md](NOTIFICATIONS.md).

## 7. Security requirements

- Enable Email/Password in Firebase Authentication.
- Use Firestore Security Rules to protect profile documents.
- Prevent customers from changing their own role to `ADMIN`.
- Ensure administrator-only operations are authorized by backend rules, not just by navigation or UI visibility.
- Never place Firebase Admin SDK service-account credentials in the mobile app.
- Review Firebase API key restrictions and application restrictions for the deployed platforms.
