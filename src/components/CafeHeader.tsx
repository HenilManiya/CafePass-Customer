import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { MapPin } from '@/components/Icon';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useScreenSize } from '@/hooks/useScreenSize';

interface CafeHeaderProps {
  cafeName?: string;
  branchName?: string;
  logoUrl?: string;
  variant?: 'small' | 'large';
}

export function CafeHeader({
  cafeName,
  branchName,
  logoUrl,
  variant = 'large'
}: CafeHeaderProps) {
  const { width, isCompactW } = useScreenSize();
  const smallSize = Math.min(Math.round(width * 0.12), 52);
  const largeSize = isCompactW ? 80 : 96;
  const isLarge = variant === 'large';

  return (
    <View style={[
      styles.container, 
      isLarge ? styles.containerLarge : styles.containerSmall
    ]}>
      {logoUrl && (
        <View
          style={
            isLarge
              ? styles.imageContainerLarge
              : [styles.imageContainerSmall, { borderRadius: smallSize / 2 }]
          }
        >
          <Image
            source={{ uri: logoUrl }}
            style={[
              styles.image,
              isLarge
                ? { width: largeSize, height: largeSize, borderRadius: largeSize / 2 }
                : { width: smallSize, height: smallSize, borderRadius: smallSize / 2 }
            ]}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={150}
          />
        </View>
      )}

      <View style={styles.textContainer}>
        <Text
          style={[
            styles.titleText,
            isLarge ? styles.titleTextLarge : styles.titleTextSmall
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit={true}
          minimumFontScale={0.5}
        >
          {cafeName}
        </Text>

        {branchName && (
          <View style={styles.branchContainer}>
            <MapPin size={isLarge ? 14 : 12} color={Colors.dark.textSecondary} />
            <Text 
              style={[
                styles.branchText,
                isLarge ? styles.branchTextLarge : styles.branchTextSmall
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit={true}
              minimumFontScale={0.5}
            >
              {branchName.toLowerCase().includes('branch') ? branchName : `${branchName} Branch`}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  containerLarge: {
    width: '100%',
    paddingHorizontal: 8,
    marginTop: 8,
  },
  containerSmall: {
    paddingRight: 12,
  },
  imageContainerLarge: {
    marginRight: 16,
    borderRadius: 32,
  },
  imageContainerSmall: {
    marginRight: 12,
  },
  image: {
    backgroundColor: Colors.dark.border,
    borderWidth: 1.5,
    borderColor: Colors.dark.badge,
  },
  imageLarge: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  titleText: {
    color: Colors.dark.text,
    fontFamily: Typography.serif,
    letterSpacing: -0.5,
  },
  titleTextLarge: {
    fontSize: 30,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.55)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  titleTextSmall: {
    fontSize: 24,
  },
  branchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  branchText: {
    color: Colors.dark.textSecondary,
    marginLeft: 6,
    flex: 1,
    textTransform: 'uppercase',
  },
  branchTextLarge: {
    fontSize: 12,
    letterSpacing: 2,
    fontWeight: 'bold',
  },
  branchTextSmall: {
    fontSize: 10,
    letterSpacing: 1,
  },
});
