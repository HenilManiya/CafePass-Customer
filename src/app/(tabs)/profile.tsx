import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/context/AuthContext';
import { useScreenSize } from '@/hooks/useScreenSize';
import { deleteMyAccount, fetchProfileStats } from '@/services/cafePassApi';
import { LinearGradient } from '@/components/LinearGradient';
import { AnimatedView as MotiView } from '@/components/ui/AnimatedView';
import { HomeHeader } from '@/components/ui/HomeHeader';
import { User, ChevronRight, Clock, Info, Heart, Trash2, LogOut } from '@/components/Icon';
import { DialogModal, DialogState, defaultDialogState } from '@/components/modals/DialogModal';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';

export default function Profile() {
  const router = useRouter();
  const { isCompactW, isCompactH } = useScreenSize();
  const { session, profile, signOut } = useAuthStore();
  const userName = profile?.name || profile?.full_name || profile?.first_name || session?.user?.user_metadata?.name || session?.user?.user_metadata?.full_name || 'Coffee Lover';
  const userEmail = session?.user?.email || 'user@example.com';
  const userPhone = profile?.phone || session?.user?.user_metadata?.phone || null;

  const [stats, setStats] = useState({ coffees: 0, rewards: 0, pending: 0, used: 0 });
  const [dialog, setDialog] = useState<DialogState>(defaultDialogState);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) return;

    fetchProfileStats(userId).then(setStats).catch(() => {});
  }, [session?.user?.id]);

  const menuItems = [
    { id: 'my-rewards', icon: Heart, label: 'My Rewards' },
    { id: 'history', icon: Clock, label: 'Punch History' },
    { id: 'about', icon: Info, label: 'Help & Support' },
    { id: 'privacy', icon: Info, label: 'Privacy & Terms' },
  ];

  const confirmDeleteAccount = () => {
    if (deleting) return;
    setDialog({
      visible: true,
      type: 'warning',
      title: 'Delete Account?',
      message: 'This will permanently delete your account and all loyalty cards. This action cannot be undone.',
      buttons: [
        { text: 'Cancel', onPress: () => {}, style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await deleteMyAccount();
              router.replace('/login');
            } catch (err: any) {
              setDialog({
                visible: true,
                type: 'error',
                title: 'Deletion Failed',
                message: err.message || 'Could not delete account.',
              });
            } finally {
              setDeleting(false);
            }
          },
        },
      ],
    });
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <HomeHeader title="Profile" />
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isCompactH && { paddingTop: 8, paddingBottom: 90 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* User Card */}
          <MotiView
            from={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 100 }}
            style={[styles.userCard, isCompactH && { padding: '3%', marginBottom: 10 }]}
          >
            <LinearGradient colors={[Colors.dark.hex_26140b, Colors.dark.hex_1c0f0a]} style={StyleSheet.absoluteFill} />
            <View
              style={[
                styles.avatarContainer,
                isCompactW && { width: 42, height: 42, borderRadius: 21, marginRight: 10 },
              ]}
            >
              <User size={isCompactW ? 20 : 24} color={Colors.dark.primary} />
            </View>
            <View style={styles.userInfo}>
              <Text style={[styles.userName, isCompactW && { fontSize: 16 }]} numberOfLines={1} adjustsFontSizeToFit>
                {userName}
              </Text>
              <Text style={styles.userEmail} numberOfLines={1}>
                {userEmail}
              </Text>
              {userPhone && <Text style={styles.userPhone}>{userPhone}</Text>}
            </View>
          </MotiView>

          {/* Stats Row */}
          <View style={[styles.statsRow, isCompactH && { rowGap: 8, marginBottom: 12 }]}>
            <MotiView from={{ opacity: 0, translateY: 20 }} animate={{ opacity: 1, translateY: 0 }} transition={{ delay: 200 }} style={[styles.statBox, isCompactH && { paddingVertical: 9 }]}>
              <Text style={[styles.statNumber, isCompactW && { fontSize: 18 }]}>{stats.coffees}</Text>
              <Text style={styles.statLabel}>Coffees</Text>
            </MotiView>
            <MotiView from={{ opacity: 0, translateY: 20 }} animate={{ opacity: 1, translateY: 0 }} transition={{ delay: 300 }} style={[styles.statBox, isCompactH && { paddingVertical: 9 }]}>
              <Text style={[styles.statNumber, isCompactW && { fontSize: 18 }]}>{stats.rewards}</Text>
              <Text style={styles.statLabel}>Rewards</Text>
            </MotiView>
            <MotiView from={{ opacity: 0, translateY: 20 }} animate={{ opacity: 1, translateY: 0 }} transition={{ delay: 400 }} style={[styles.statBox, isCompactH && { paddingVertical: 9 }]}>
              <Text style={[styles.statNumber, isCompactW && { fontSize: 18 }]}>{stats.pending}</Text>
              <Text style={styles.statLabel}>Available</Text>
            </MotiView>
            <MotiView from={{ opacity: 0, translateY: 20 }} animate={{ opacity: 1, translateY: 0 }} transition={{ delay: 500 }} style={[styles.statBox, isCompactH && { paddingVertical: 9 }]}>
              <Text style={[styles.statNumber, isCompactW && { fontSize: 18 }]}>{stats.used}</Text>
              <Text style={styles.statLabel}>Used</Text>
            </MotiView>
          </View>

          {/* Menu Items */}
          <View style={[styles.menuContainer, isCompactH && { marginBottom: 12, padding: 4 }]}>
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <MotiView key={item.id} from={{ opacity: 0, translateX: -20 }} animate={{ opacity: 1, translateX: 0 }} transition={{ delay: 300 + index * 100 }}>
                  <TouchableOpacity
                    style={[styles.menuItem, isCompactH && { paddingVertical: 8 }]}
                    activeOpacity={0.7}
                    onPress={() => router.push({ pathname: `/${item.id}` as any, params: { from: 'profile' } })}
                  >
                    <View style={styles.menuItemLeft}>
                      <View
                        style={[
                          styles.menuIconBox,
                          isCompactW && { width: 30, height: 30, borderRadius: 15, marginRight: 10 },
                        ]}
                      >
                        <Icon size={isCompactW ? 15 : 17} color={Colors.dark.primary} />
                      </View>
                      <Text style={[styles.menuItemLabel, isCompactW && { fontSize: 14 }]}>{item.label}</Text>
                    </View>
                    <ChevronRight size={18} color={Colors.dark.textSecondary} />
                  </TouchableOpacity>
                </MotiView>
              );
            })}
          </View>

          <TouchableOpacity
            onPress={signOut}
            style={[styles.logoutBtn, isCompactH && { paddingVertical: 10 }]}
          >
            <LogOut size={16} color={Colors.dark.primary} />
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={confirmDeleteAccount}
            disabled={deleting}
            style={[styles.deleteAccountBtn, isCompactH && { paddingVertical: 10 }]}
          >
            <Trash2 size={16} color={Colors.dark.error} />
            <Text style={styles.deleteAccountText}>
              {deleting ? 'Deleting Account...' : 'Delete Account'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
      <DialogModal dialog={dialog} setDialog={setDialog} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  scrollContent: { paddingHorizontal: '4%', paddingTop: 12, paddingBottom: 100 },
  userCard: {
    flexDirection: 'row', alignItems: 'center', padding: '4%', borderRadius: 20,
    marginBottom: 14, overflow: 'hidden', borderWidth: 1, borderColor: Colors.dark.borderSubtle,
    shadowColor: Colors.dark.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 12
  },
  avatarContainer: {
    width: 50, height: 50, borderRadius: 25, backgroundColor: Colors.dark.primaryLight,
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
    borderWidth: 1, borderColor: Colors.dark.primaryMuted
  },
  userInfo: { flex: 1 },
  userName: { fontSize: 18, fontWeight: 'bold', color: Colors.dark.text, marginBottom: 2, fontFamily: Typography.serif },
  userEmail: { fontSize: 13, color: Colors.dark.textSecondary },
  userPhone: { fontSize: 12, color: Colors.dark.muted, marginTop: 2 },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10, marginBottom: 16 },
  statBox: {
    width: '48.5%', backgroundColor: Colors.dark.cardBackground, paddingVertical: 12, paddingHorizontal: 10, borderRadius: 16,
    alignItems: 'center', borderWidth: 1, borderColor: Colors.dark.borderSubtle
  },
  statNumber: { fontSize: 20, fontWeight: 'bold', color: Colors.dark.primary, marginBottom: 2, fontFamily: Typography.serif },
  statLabel: { fontSize: 11, color: Colors.dark.textSecondary, textTransform: 'uppercase', letterSpacing: 1 },
  menuContainer: { marginBottom: 16, backgroundColor: Colors.dark.cardBackground, borderRadius: 20, padding: 6, borderWidth: 1, borderColor: Colors.dark.borderSubtle },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, paddingHorizontal: 10, borderRadius: 14 },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center' },
  menuIconBox: { width: 34, height: 34, borderRadius: 17, backgroundColor: Colors.dark.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  menuItemLabel: { fontSize: 15, color: Colors.dark.text, fontWeight: '500' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.dark.primaryMuted,
    backgroundColor: Colors.dark.cardBackground,
    marginBottom: 10,
  },
  logoutText: { color: Colors.dark.primary, fontSize: 14, fontWeight: 'bold' },
  deleteAccountBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.dark.error,
    backgroundColor: Colors.dark.cardBackground,
    marginBottom: 16,
  },
  deleteAccountText: { color: Colors.dark.error, fontSize: 14, fontWeight: 'bold' },
});
