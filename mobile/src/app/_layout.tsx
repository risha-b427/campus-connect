import { Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";

import { AuthProvider, useAuth } from "@/features/auth/AuthProvider";
import { CheckInProvider } from "@/features/check/context/CheckInContext";
import { colors } from "@/shared/ui/theme";

// Shared look for the screens that show a top bar (Search, Notifications).
const stackHeader = {
  headerShown: true,
  headerBackTitle: "Back",
  headerStyle: { backgroundColor: colors.page },
  headerTintColor: colors.ink,
  headerTitleStyle: { fontWeight: "800" as const },
  headerShadowVisible: false,
};

function RootNavigator() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.page }}>
        <ActivityIndicator color={colors.ink} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.page } }}>
      {/* Only logged-out people can see these screens. After logging in or
          signing up, go to Home. */}
      <Stack.Protected guard={!session} redirectTo="/(tabs)/home">
        <Stack.Screen name="index" />
        <Stack.Screen name="sign-up" />
        <Stack.Screen name="forgot-password" />
      </Stack.Protected>

      {/* The reset link logs you in briefly, so this screen is open to everyone. */}
      <Stack.Screen name="reset-password" />

      {/* Only logged-in people can see the app. After logging out, go back to
          the login screen. */}
      <Stack.Protected guard={!!session} redirectTo="/">
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="search" options={{ ...stackHeader, title: "Search" }} />
        <Stack.Screen name="notifications" options={{ ...stackHeader, title: "Notifications" }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <CheckInProvider>
        <RootNavigator />
      </CheckInProvider>
    </AuthProvider>
  );
}
