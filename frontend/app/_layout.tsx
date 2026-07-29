import { Stack } from "expo-router";
import { useEffect } from "react";
import * as Notifications from "expo-notifications";
import { requestNotificationPermissions } from "@/share/notifications";
import { ThemeProvider } from "@/share/ThemeContext";

// Configure how notifications appear when the app is in the FOREGROUND
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function RootLayout() {
  useEffect(() => {
    // Request OS notification permissions once on app startup
    requestNotificationPermissions().then((granted) => {
      if (granted) {
        console.log('[RootLayout] Notification permissions granted');
      } else {
        console.warn('[RootLayout] Notification permissions not granted');
      }
    });

    // Listen for notifications received while app is foregrounded
    const receivedSub = Notifications.addNotificationReceivedListener((notification) => {
      console.log('[Notification Received Foreground]', notification.request.content.title);
    });

    // Listen for when user taps a notification
    const responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
      console.log('[Notification Tapped]', data);
      // Could navigate to Todos tab here in the future:
      // router.push('/(tabs)/Todos');
    });

    return () => {
      receivedSub.remove();
      responseSub.remove();
    };
  }, []);

  return (
    <ThemeProvider>
      <Stack screenOptions={{
        headerShown: false,
        headerBackTitle: '',
      }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" options={{ title: "", gestureEnabled: false }} />
      </Stack>
    </ThemeProvider>
  );
}
