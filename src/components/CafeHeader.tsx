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
  const { isCompactW } = useScreenSize();
  const smallSize = isCompactW ? 36 : 42;
  const largeSize = isCompactW ? 44 : 48;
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
              ? [styles.imageContainerLarge, { borderRadius: largeSize / 2 }]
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
            isLarge ? styles.titleTextLarge : styles.titleTextSmall,
            isCompactW && { fontSize: isLarge ? 18 : 17 },
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit={true}
          minimumFontScale={0.5}
        >
          {cafeName}
        </Text>

        {branchName && (
          <View style={styles.branchContainer}>
            <MapPin size={11} color={Colors.dark.textSecondary} />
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
    paddingHorizontal: 4,
  },
  containerSmall: {
    paddingRight: 10,
  },
  imageContainerLarge: {
    marginRight: 12,
  },
  imageContainerSmall: {
    marginRight: 10,
  },
  image: {
    backgroundColor: Colors.dark.border,
    borderWidth: 1.5,
    borderColor: Colors.dark.badge,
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
    fontSize: 20,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.55)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  titleTextSmall: {
    fontSize: 19,
  },
  branchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  branchText: {
    color: Colors.dark.textSecondary,
    marginLeft: 5,
    flex: 1,
    textTransform: 'uppercase',
  },
  branchTextLarge: {
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: 'bold',
  },
  branchTextSmall: {
    fontSize: 10,
    letterSpacing: 0.8,
  },
});
