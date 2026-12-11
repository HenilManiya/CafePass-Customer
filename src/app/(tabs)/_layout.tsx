import { Tabs } from 'expo-router';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Coffee, Gift, MapPin, Scan, User } from '@/components/Icon';
import { Colors } from '@/constants/Colors';
import { useScreenSize } from '@/hooks/useScreenSize';

function CustomTabBar({ state, navigateToTab }: any) {
  const insets = useSafeAreaInsets();
  const { isCompact } = useScreenSize();
  const currentRoute = state.routes[state.index]?.name;

  const goToTab = (name: string) => {
    const route = state.routes.find((r: any) => r.name === name);
    if (route) {
      navigateToTab(route.key);
    }
  };

  return (
    <View style={[styles.bottomNav, { paddingBottom: Math.max(insets.bottom, 6), height: (isCompact ? 50 : 54) + Math.max(insets.bottom, 6) }]}>
      <TouchableOpacity onPress={() => goToTab('index')} style={[styles.tabButton, { opacity: currentRoute === 'index' ? 1 : 0.4 }]}>
        <Coffee size={isCompact ? 18 : 19} color={currentRoute === 'index' ? Colors.dark.primary : 'white'} />
        <Text style={[styles.tabText, { color: currentRoute === 'index' ? Colors.dark.primary : 'white' }]}>Cards</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => goToTab('discover')} style={[styles.tabButton, { opacity: currentRoute === 'discover' ? 1 : 0.4 }]}>
        <MapPin size={isCompact ? 18 : 19} color={currentRoute === 'discover' ? Colors.dark.primary : 'white'} />
        <Text style={[styles.tabText, { color: currentRoute === 'discover' ? Colors.dark.primary : 'white' }]}>Discover</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => goToTab('scan')} style={styles.centerScannerButton}>
        <View style={[styles.scannerCircle, isCompact && { width: 46, height: 46, borderRadius: 23 }]}>
          <Scan size={isCompact ? 21 : 24} color={Colors.dark.dark} />
        </View>
        <Text style={[styles.scannerLabel, { color: currentRoute === 'scan' ? Colors.dark.primary : Colors.dark.textSecondary }]}>Scan QR</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => goToTab('rewards')} style={[styles.tabButton, { opacity: currentRoute === 'rewards' ? 1 : 0.4 }]}>
        <Gift size={isCompact ? 18 : 19} color={currentRoute === 'rewards' ? Colors.dark.primary : 'white'} />
        <Text style={[styles.tabText, { color: currentRoute === 'rewards' ? Colors.dark.primary : 'white' }]}>Rewards</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => goToTab('profile')} style={[styles.tabButton, { opacity: currentRoute === 'profile' ? 1 : 0.4 }]}>
        <User size={isCompact ? 18 : 19} color={currentRoute === 'profile' ? Colors.dark.primary : 'white'} />
        <Text style={[styles.tabText, { color: currentRoute === 'profile' ? Colors.dark.primary : 'white' }]}>Profile</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: 'transparent' } }}
      screenLayout={({ children }) => (
        <View style={{ flex: 1, backgroundColor: 'transparent' }}>{children}</View>
      )}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="discover" />
      <Tabs.Screen name="scan" />
      <Tabs.Screen name="rewards" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bottomNav: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
    paddingHorizontal: 12, borderTopWidth: 1, borderTopColor: Colors.dark.border,
    borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: Colors.dark.dark,
    position: 'absolute', bottom: 0, width: '100%',
  },
  tabButton: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingVertical: 2 },
  tabText: { fontSize: 11, marginTop: 2, fontWeight: 'bold' },
  centerScannerButton: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingVertical: 2 },
  scannerCircle: {
    backgroundColor: Colors.dark.primary, width: 52, height: 52, borderRadius: 26, marginBottom: 6,
    alignItems: 'center', justifyContent: 'center', borderWidth: 3.5, borderColor: Colors.dark.dark,
    shadowColor: Colors.dark.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 8, elevation: 6
  },
  scannerLabel: { color: Colors.dark.textSecondary, fontSize: 11, marginTop: 2, fontWeight: 'bold' },
});
