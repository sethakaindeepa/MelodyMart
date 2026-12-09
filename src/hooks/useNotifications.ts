
import { useEffect } from "react";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";

export const useNotifications = () => {
  useEffect(() => {
   
    const notificationListener =
      Notifications.addNotificationReceivedListener(
        (notification) => {
          console.log(
            "Notification received:",
            notification.request.content
          );
        }
      );

    
    const responseListener =
      Notifications.addNotificationResponseReceivedListener(
        (response) => {
          const data =
            response.notification.request.content.data;

          console.log("Notification tapped:", data);

          if (data?.orderId) {
            router.push("/my-orders");
          }
        }
      );

    return () => {
      notificationListener.remove();
      responseListener.remove();
    };
  }, []);
};
