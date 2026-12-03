import { Stack, Redirect, useSegments } from 'expo-router';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { useAppUpdates } from '@/hooks/useAppUpdates';

function RootLayoutNav() {
  const { session, initialized } = useAuth();
  const segments = useSegments();

  if (!initialized) return null;

  const segment = segments[0] as string | undefined;
  const inAuthGroup = segment === 'login' || segment === 'signup';

  if (!session && !inAuthGroup) {
    return <Redirect href="/login" />;
  }

  if (session && inAuthGroup) {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="signup" options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="cafe/[id]" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function Layout() {
  useAppUpdates();

  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}
