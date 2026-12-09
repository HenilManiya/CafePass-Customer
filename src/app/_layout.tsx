import { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { useAppUpdates } from '@/hooks/useAppUpdates';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { OfferNotificationBanner } from '@/components/ui/OfferNotificationBanner';
import { Colors } from '@/constants/Colors';

function RootLayoutNav() {
  const { session, initialized } = useAuth();
  const { liveOffer, dismissOffer } = usePushNotifications(session?.user?.id);
  const segments = useSegments();
  const router = useRouter();

  const segment = segments[0] as string | undefined;
  const inAuthGroup = segment === 'login' || segment === 'signup';
  const isPublicRoute = inAuthGroup || segment === 'privacy';

  useEffect(() => {
    if (!initialized) return;
    if (!session && !isPublicRoute) {
      router.replace('/login');
    } else if (session && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [initialized, session, inAuthGroup, isPublicRoute, router]);

  if (!initialized) return null;

  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="notifications" options={{ headerShown: false }} />
        <Stack.Screen name="privacy" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="signup" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="cafe/[id]" options={{ headerShown: false }} />
      </Stack>
      {liveOffer && (
        <View style={styles.liveBannerOverlay}>
          <OfferNotificationBanner
            offer={liveOffer}
            onPress={() => {
              const targetCafeId = liveOffer.cafeId;
              dismissOffer();
              if (targetCafeId) router.push(`/cafe/${targetCafeId}`);
            }}
            onDismiss={dismissOffer}
          />
        </View>
      )}
    </View>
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
  liveBannerOverlay: {
    position: 'absolute',
    top: Platform.OS === 'web' ? 14 : 52,
    left: 14,
    right: 14,
    zIndex: 999,
  },
});
