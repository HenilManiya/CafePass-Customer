import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { AnimatedView as MotiView } from '@/components/ui/AnimatedView';
import { CafePassLogo } from '@/components/CafePassLogo';
import { Bell, LogOut } from '@/components/Icon';
import { useUnreadNotifications } from '@/hooks/useUnreadNotifications';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';

interface HomeHeaderProps {
  title: string;
  userName: string;
  onSignOut: () => void;
}

export function HomeHeader({ title, userName, onSignOut }: HomeHeaderProps) {
  const router = useRouter();
  const { unreadCount } = useUnreadNotifications();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <View style={styles.header}>
      <MotiView from={{ opacity: 0, translateX: -20 }} animate={{ opacity: 1, translateX: 0 }} style={styles.headerLeft}>
        <CafePassLogo size={42} />
        <View style={{ flex: 1 }}>
          <Text style={styles.greetingText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
            {greeting}, {userName}
          </Text>
          <Text style={styles.headerTitle} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5}>{title}</Text>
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
        <TouchableOpacity onPress={onSignOut} style={styles.signOutButton}>
          <LogOut size={16} color={Colors.dark.primary} />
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
    padding: 16,
    zIndex: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.borderSubtle,
    backgroundColor: Colors.dark.headerBackground,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 12,
  },
  greetingText: {
    color: Colors.dark.primary,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 2,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 24,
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
  signOutButton: {
    backgroundColor: Colors.dark.primaryLight,
    padding: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.dark.primaryMuted,
  },
});
