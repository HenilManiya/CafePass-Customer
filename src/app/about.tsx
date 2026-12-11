import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Linking, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Info, ExternalLink } from '@/components/Icon';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { AnimatedView as MotiView } from '@/components/ui/AnimatedView';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useScreenSize } from '@/hooks/useScreenSize';

const SUPPORT_EMAIL = 'priimeailabs@gmail.com';

export default function AboutScreen() {
  const { isCompactW, isCompactH } = useScreenSize();

  const openSupportEmail = async () => {
    const subject = encodeURIComponent('CafePass Support Request');
    const mailtoUrl = `mailto:${SUPPORT_EMAIL}?subject=${subject}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${SUPPORT_EMAIL}&su=${subject}`;

    if (Platform.OS === 'web') {
      try {
        await Linking.openURL(gmailUrl);
        return;
      } catch {
        // Fallback to mailto
      }
    }

    try {
      await Linking.openURL(mailtoUrl);
    } catch {
      try {
        await Linking.openURL(gmailUrl);
      } catch {
        // No handler available
      }
    }
  };

  const faqs = [
    {
      q: 'How do I join a cafe and collect stamps?',
      a: 'Tap "Scan QR" to scan a cafe\'s QR code, or pick a cafe from Discover. Then tap "Show QR to Scan" on your card and let the barista scan it to add your punch or daily calendar stamp.',
    },
    {
      q: 'What is the difference between Punch Cards and Calendar Stamp Cards?',
      a: 'Punch Cards track your stamps toward a reward (for example, 10 stamps = Free Drink). Calendar Stamp Cards record one stamp per day across the cafe\'s active cycle.',
    },
    {
      q: 'How do I redeem rewards or 1-time promo offers?',
      a: 'When you have an available reward or an eligible 1-time promo, tap "Show QR to Scan" at the counter. Staff can stamp your card, redeem your reward, or claim your promo.',
    },
    {
      q: 'Can I use stamps from one cafe at another cafe?',
      a: 'No. Loyalty cards, stamps, rewards, and promo offers are specific to each participating cafe.',
    },
    {
      q: 'How do I delete my account?',
      a: 'Open Profile → Delete Account in the app, or email priimeailabs@gmail.com from your registered email address.',
    },
  ];

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScreenHeader title="Help & Support" />

        <ScrollView
          contentContainerStyle={[styles.content, isCompactH && { paddingTop: 10 }]}
          showsVerticalScrollIndicator={false}
        >
          <MotiView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            style={[styles.contactCard, isCompactW && { padding: 18 }, isCompactH && { marginBottom: 20 }]}
          >
            <View style={styles.contactTitleRow}>
              <Info size={isCompactW ? 20 : 22} color={Colors.dark.primary} />
              <Text style={styles.contactTitle}>Need immediate help?</Text>
            </View>
            <Text style={styles.contactSubtitle}>
              Reach out to our support team anytime at {SUPPORT_EMAIL}.
            </Text>

            <TouchableOpacity onPress={() => void openSupportEmail()} style={styles.actionBtn}>
              <ExternalLink size={18} color={Colors.dark.dark} />
              <Text style={styles.actionBtnText}>Email {SUPPORT_EMAIL}</Text>
            </TouchableOpacity>
          </MotiView>

          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>

          {faqs.map((faq, index) => (
            <MotiView key={index} from={{ opacity: 0, translateY: 20 }} animate={{ opacity: 1, translateY: 0 }} transition={{ delay: 200 + index * 100 }} style={styles.faqCard}>
              <Text style={styles.faqQuestion}>{faq.q}</Text>
              <Text style={styles.faqAnswer}>{faq.a}</Text>
            </MotiView>
          ))}

          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  content: { paddingHorizontal: '4%', paddingTop: 14, paddingBottom: 24 },
  contactCard: { backgroundColor: Colors.dark.hex_26140b, padding: 22, borderRadius: 24, alignItems: 'center', marginBottom: 26, borderWidth: 1, borderColor: Colors.dark.borderSubtle },
  contactTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  contactTitle: { color: Colors.dark.text, fontSize: 18, fontWeight: 'bold' },
  contactSubtitle: { color: Colors.dark.textSecondary, fontSize: 14, textAlign: 'center', marginBottom: 20, lineHeight: 20 },
  actionBtn: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: Colors.dark.primary, paddingVertical: 13, borderRadius: 16 },
  actionBtnText: { color: Colors.dark.dark, fontWeight: 'bold', fontSize: 14 },
  sectionTitle: { color: Colors.dark.text, fontSize: 18, fontWeight: 'bold', fontFamily: Typography.serif, marginBottom: 16, marginLeft: 4 },
  faqCard: { backgroundColor: Colors.dark.cardBackground, padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: Colors.dark.borderSubtle },
  faqQuestion: { color: Colors.dark.primary, fontFamily: Typography.serif, fontSize: 16, fontWeight: 'bold', marginBottom: 6 },
  faqAnswer: { color: Colors.dark.textSecondary, fontSize: 14, lineHeight: 20 }
});
