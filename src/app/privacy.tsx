import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from '@/components/LinearGradient';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';

const SECTIONS = [
  {
    title: '1. Data We Collect',
    body: 'CafePass collects your name, email address, phone number, and date of birth to create your loyalty account, plus your loyalty stamps, rewards, and optional push notification token.',
  },
  {
    title: '2. Camera & Notifications',
    body: 'Camera access is used solely to scan partner cafe QR codes. Push notifications are used only to send you offers and announcements from cafes you have visited.',
  },
  {
    title: '3. Data Security',
    body: 'All traffic is encrypted in transit over HTTPS/TLS. Your loyalty cards and QR sessions are protected by short-lived signed tokens and row-level access controls.',
  },
  {
    title: '4. Your Rights & Account Deletion',
    body: 'You can permanently delete your CafePass account at any time by opening the app and tapping Profile → Delete Account, or by emailing priimeailabs@gmail.com from your registered email with the subject "Delete CafePass Account". Deleting your account permanently removes your profile (name, email, phone, DOB), push token, loyalty cards, stamps, and rewards immediately with no retention period.',
  },
  {
    title: '5. Terms of Service',
    body: 'Stamps, rewards, and 1-time promotional offers are issued and fulfilled directly by participating partner cafes and have no cash value.',
  },
];

export default function PrivacyScreen() {
  return (
    <View style={styles.container}>
      <LinearGradient colors={[Colors.dark.background, Colors.dark.hex_2e1911]} style={StyleSheet.absoluteFill} />
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <ScreenHeader title="Privacy & Terms" />
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {SECTIONS.map((s) => (
            <View key={s.title} style={styles.card}>
              <Text style={styles.sectionTitle}>{s.title}</Text>
              <Text style={styles.sectionBody}>{s.body}</Text>
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.dark.background },
  safeArea: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 32, gap: 12 },
  card: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.dark.borderSubtle,
  },
  sectionTitle: {
    color: Colors.dark.primary,
    fontFamily: Typography.serif,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  sectionBody: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
});

