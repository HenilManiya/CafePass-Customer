import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { AnimatedView as MotiView } from '@/components/ui/AnimatedView';
import { CafePassLogo } from '@/components/CafePassLogo';
import { Bell } from '@/components/Icon';
import { useAuthStore } from '@/context/AuthContext';
import { useUnreadNotifications } from '@/hooks/useUnreadNotifications';
import { useScreenSize } from '@/hooks/useScreenSize';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';

interface HomeHeaderProps {
  title: string;
}

export function HomeHeader({ title }: HomeHeaderProps) {
  const router = useRouter();
  const { session, profile } = useAuthStore();
  const { unreadCount } = useUnreadNotifications();
  const { isCompactW, isCompactH } = useScreenSize();
  const userName =
    profile?.name ||
    profile?.full_name ||
    profile?.first_name ||
    session?.user?.user_metadata?.name ||
    session?.user?.user_metadata?.full_name ||
    'Coffee Lover';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <View style={[styles.header, isCompactH && { paddingVertical: 9 }]}>
      <MotiView from={{ opacity: 0, translateX: -20 }} animate={{ opacity: 1, translateX: 0 }} style={styles.headerLeft}>
        <CafePassLogo size={isCompactW ? 28 : 34} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.greetingText} numberOfLines={1} ellipsizeMode="tail">
            {greeting}, {userName}
          </Text>
          <Text style={[styles.headerTitle, isCompactW && { fontSize: 18 }]} numberOfLines={1} ellipsizeMode="tail">
            {title}
          </Text>
        </View>
      </MotiView>
      <MotiView from={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} style={styles.actionsRow}>
        <TouchableOpacity onPress={() => router.push('/notifications')} style={styles.iconButton}>
          <Bell size={16} color={Colors.dark.primary} />
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </MotiView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: '4%',
    paddingVertical: 12,
    zIndex: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.borderSubtle,
    backgroundColor: Colors.dark.headerBackground,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginRight: 8,
  },
  greetingText: {
    color: Colors.dark.primary,
    fontSize: 9.5,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: Typography.serif,
    color: Colors.dark.text,
    letterSpacing: -0.5,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    backgroundColor: Colors.dark.primaryLight,
    padding: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.dark.primaryMuted,
    position: 'relative',
  },
  unreadBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: Colors.dark.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: Colors.dark.background,
  },
  unreadBadgeText: {
    color: Colors.dark.dark,
    fontSize: 9,
    fontWeight: 'bold',
  },
});
