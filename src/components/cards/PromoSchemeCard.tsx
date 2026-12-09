import { View, Text, StyleSheet } from 'react-native';
import { ActiveScheme } from '@/services/cafePassApi';
import { Colors } from '@/constants/Colors';

interface PromoSchemeCardProps {
  scheme: ActiveScheme;
  showEyebrow?: boolean;
}

/**
 * Displays a single 1-time cafe promo scheme with expiry date and Available / Claimed status badge.
 */
export function PromoSchemeCard({ scheme, showEyebrow = false }: PromoSchemeCardProps) {
  return (
    <View style={[styles.card, scheme.claimed && styles.cardClaimed]}>
      <View style={styles.textCol}>
        {showEyebrow && <Text style={styles.eyebrow}>1-TIME CAFE PROMO</Text>}
        <Text style={styles.title}>{scheme.title}</Text>
        <Text style={styles.expiry}>
          Valid until{' '}
          {new Date(scheme.expires_at).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
        </Text>
      </View>
      <View style={[styles.badge, scheme.claimed ? styles.badgeClaimed : styles.badgeAvailable]}>
        <Text style={[styles.badgeText, scheme.claimed ? styles.badgeTextClaimed : styles.badgeTextAvailable]}>
          {scheme.claimed ? 'Claimed ✓' : 'Available'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: Colors.dark.overlay,
    borderWidth: 1,
    borderColor: Colors.dark.primary,
  },
  cardClaimed: {
    borderColor: Colors.dark.borderSubtle,
    opacity: 0.72,
  },
  textCol: {
    flex: 1,
    gap: 2,
  },
  eyebrow: {
    color: Colors.dark.primary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  title: {
    color: Colors.dark.text,
    fontSize: 15,
    fontWeight: '700',
  },
  expiry: {
    color: Colors.dark.muted,
    fontSize: 12,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeAvailable: {
    backgroundColor: Colors.dark.badge,
    borderColor: Colors.dark.primary,
  },
  badgeClaimed: {
    backgroundColor: Colors.dark.shadowLight,
    borderColor: Colors.dark.borderSubtle,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  badgeTextAvailable: {
    color: Colors.dark.primary,
  },
  badgeTextClaimed: {
    color: Colors.dark.muted,
  },
});

