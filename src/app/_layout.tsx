import { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { useAppUpdates } from '@/hooks/useAppUpdates';
import { Colors } from '@/constants/Colors';

function RootLayoutNav() {
  const { session, initialized } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  const segment = segments[0] as string | undefined;
  const inAuthGroup = segment === 'login' || segment === 'signup';

  useEffect(() => {
    if (!initialized) return;
    if (!session && !inAuthGroup) {
      router.replace('/login');
    } else if (session && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [initialized, session, inAuthGroup, router]);

  if (!initialized) return null;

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
      <View style={styles.webRoot}>
        <View style={styles.appFrame}>
          <RootLayoutNav />
        </View>
      </View>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  webRoot: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    alignItems: 'center',
  },
  appFrame: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 500 : undefined,
    overflow: 'hidden',
  },
});
