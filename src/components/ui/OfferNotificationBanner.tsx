import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { CafePassLogo } from '@/components/CafePassLogo';
import { Colors } from '@/constants/Colors';

export interface OfferBannerData {
  cafeName: string;
  cafeLogoUrl?: string | null;
  title?: string | null;
  message: string;
  imageUrl?: string | null;
  timeLabel?: string;
}

interface OfferNotificationBannerProps {
  offer: OfferBannerData;
  onPress?: () => void;
  onDismiss?: () => void;
}

export function OfferNotificationBanner({
  offer,
  onPress,
  onDismiss,
}: OfferNotificationBannerProps) {
  return (
    <TouchableOpacity
      activeOpacity={onPress ? 0.88 : 1}
      onPress={onPress}
      disabled={!onPress}
      style={styles.card}
    >
      {/* Top App Identity Row */}
      <View style={styles.appRow}>
        <View style={styles.appBrandLeft}>
          <CafePassLogo size={16} />
          <Text style={styles.appNameText}>CAFEPASS</Text>
          <Text style={styles.timeText}>• {offer.timeLabel || 'now'}</Text>
        </View>
        {onDismiss && (
          <TouchableOpacity onPress={onDismiss} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={styles.dismissText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Cafe + Offer Content */}
      <View style={styles.bodyRow}>
        {offer.cafeLogoUrl ? (
          <Image
            source={{ uri: offer.cafeLogoUrl }}
            style={styles.cafeLogo}
            contentFit="cover"
            cachePolicy="memory-disk"
          />
        ) : (
          <View style={styles.cafeLogoFallback}>
            <CafePassLogo size={20} />
          </View>
        )}

        <View style={styles.textCol}>
          <Text style={styles.cafeName} numberOfLines={1}>
            {offer.cafeName}
          </Text>
          {Boolean(offer.title) && (
            <Text style={styles.offerTitle} numberOfLines={1}>
              {offer.title}
            </Text>
          )}
          <Text style={styles.offerMessage} numberOfLines={2}>
            {offer.message}
          </Text>
        </View>

        {Boolean(offer.imageUrl) && (
          <Image
            source={{ uri: offer.imageUrl! }}
            style={styles.offerImage}
            contentFit="cover"
            cachePolicy="memory-disk"
          />
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: Colors.dark.hex_2e1911,
    borderWidth: 1,
    borderColor: Colors.dark.primary,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 18,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
  },
  appRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  appBrandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  appNameText: {
    color: Colors.dark.primary,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.2,
  },
  timeText: {
    color: Colors.dark.muted,
    fontSize: 10,
  },
  dismissText: {
    color: Colors.dark.muted,
    fontSize: 13,
    fontWeight: 'bold',
  },
  bodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cafeLogo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.dark.badge,
  },
  cafeLogoFallback: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.dark.badge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: {
    flex: 1,
  },
  cafeName: {
    color: Colors.dark.primary,
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  offerTitle: {
    color: Colors.dark.text,
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 1,
  },
  offerMessage: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  offerImage: {
    width: 52,
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.dark.borderSubtle,
  },
});

