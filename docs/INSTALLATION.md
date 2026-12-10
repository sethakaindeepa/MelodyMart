# Installation and Development Setup

## 1. Prerequisites

Install the following tools:

- Node.js and npm
- Git
- Visual Studio Code or another editor
- Android Studio and an Android emulator, or a physical Android device
- Expo account (for EAS builds)
- Firebase project
- Supabase project
- Supabase CLI (for Edge Function deployment)
- Deno support in your editor (recommended for Edge Function development)

## 2. Clone and install

```bash
git clone https://github.com/sethakaindeepa/MelodyMart
cd my-app
npm install
```

## 3. Firebase setup

1. Create or select a Firebase project.
2. Enable Email/Password in Authentication.
3. Create a Cloud Firestore database.
4. Register the Android app using the package identifier from `app.json` (`com.sethaka.melodymart` in the supplied project).
5. Download your project's `google-services.json` and place it at the project root if building for Android.
6. Configure the Firebase client values in `src/firebase/config.native.ts` and `src/firebase/config.web.ts`.
7. Create and test Firestore Security Rules before using real data.

The native configuration initializes Firebase Authentication with React Native AsyncStorage persistence.

## 4. Supabase setup

1. Create a Supabase project.
2. Create a Storage bucket named `melodymart-assets`.
3. Configure Storage policies for the intended upload and read behavior.
4. Create a local `.env` file at the project root:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

5. Restart Expo after changing environment variables.

Do not put the Supabase service-role key in the mobile app.

## 5. Deploy the Edge Function

From the project root:

```bash
npx supabase login
npx supabase link --project-ref YOUR_SUPABASE_PROJECT_REF
npx supabase secrets set FIREBASE_WEB_API_KEY=your_firebase_web_api_key
npx supabase functions deploy send-order-notification
```

The Edge Function source uses the Firebase project ID constant in `supabase/functions/send-order-notification/index.ts`. Update it when configuring a different Firebase project.

## 6. Run the app

```bash
npx expo start
```

Available scripts:

```bash
npm run android
npm run ios
npm run web
npm run lint
```

For push notification testing, use a physical device and a development/standalone build with the required native configuration.

## 7. EAS builds

The repository includes `eas.json` with `development`, `preview`, and `production` profiles. Review the Expo EAS documentation and confirm the desired Android artifact type and credentials before building.

Example:

```bash
npx eas-cli build --platform android --profile development
```

## 8. Before sharing or publishing

- Replace project-specific Firebase and Supabase configuration with your own.
- Do not commit `.env`, service-account credentials, signing keys, or Supabase service-role keys.
- Keep local generated folders such as `node_modules/`, `.expo/`, and `supabase/.temp/` out of Git.
- Confirm Firestore Rules and Storage policies.
- Test customer and administrator workflows with separate accounts.
