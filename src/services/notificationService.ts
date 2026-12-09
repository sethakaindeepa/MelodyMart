
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";

import {
  doc,
  updateDoc,
  arrayUnion,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "../firebase/config.native";


Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});


export const registerForPushNotifications = async (): Promise<
  string | null
> => {
  try {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      throw new Error("Please log in before enabling notifications.");
    }

   
    if (!Device.isDevice) {
      console.log("Push notifications require a physical device.");
      return null;
    }

    
    if (Device.osName === "Android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "MelodyMart Notifications",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#208AEF",
      });
    }

    
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();

    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } =
        await Notifications.requestPermissionsAsync();

      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      console.log("Notification permission was not granted.");
      return null;
    }

    
    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ??
      Constants.easConfig?.projectId;

    if (!projectId) {
      throw new Error(
        "EAS project ID is missing. Configure your project with EAS first."
      );
    }

    
    const tokenResponse =
      await Notifications.getExpoPushTokenAsync({
        projectId,
      });

    const expoPushToken = tokenResponse.data;

    
    const userRef = doc(db, "users", currentUser.uid);

    await updateDoc(userRef, {
      expoPushTokens: arrayUnion(expoPushToken),
      notificationUpdatedAt: serverTimestamp(),
    });

    console.log("Expo Push Token:", expoPushToken);

    return expoPushToken;
  } catch (error) {
    console.error("Notification registration failed:", error);
    throw error;
  }
};
