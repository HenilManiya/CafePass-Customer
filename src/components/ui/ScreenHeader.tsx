import type { ReactNode } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft } from '@/components/Icon';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useScreenSize } from '@/hooks/useScreenSize';

interface ScreenHeaderProps {
  title?: string;
  titleNode?: ReactNode;
  rightAction?: ReactNode;
  variant?: 'default' | 'overlay';
  onBack?: () => void;
}

/**
 * Shared back-navigation header for secondary and detail screens.
 */
export function ScreenHeader({
  title,
  titleNode,
  rightAction,
  variant = 'default',
  onBack,
}: ScreenHeaderProps) {
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { isCompactW, isCompactH } = useScreenSize();
  const isOverlay = variant === 'overlay';

  const handleBack = () => {
    if (onBack) return onBack();
    if (router.canGoBack()) return router.back();
    router.replace(from === 'profile' ? '/(tabs)/profile' : '/');
  };

  return (
    <View
      style={[
        styles.header,
        isOverlay ? styles.headerOverlay : isCompactH && { paddingVertical: 12 },
      ]}
    >
      <TouchableOpacity
        onPress={handleBack}
        style={[
          isOverlay
            ? [styles.overlayBtn, isCompactW && { width: 40, height: 40, borderRadius: 20 }]
            : styles.backBtn,
        ]}
      >
        <ChevronLeft
          size={isCompactW ? (isOverlay ? 20 : 21) : 24}
          color={isOverlay ? 'white' : Colors.dark.text}
        />
      </TouchableOpacity>
      {titleNode ?? (title ? (
        <Text style={[styles.headerTitle, isCompactW && { fontSize: 18 }]}>{title}</Text>
      ) : (
        <View />
      ))}
      {rightAction ?? <View style={isOverlay ? styles.overlaySpacer : styles.spacer} />}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: '4%',
    paddingVertical: 16,
  },
  headerOverlay: {
    paddingVertical: 6,
    zIndex: 10,
  },
  backBtn: {
    padding: 8,
    marginLeft: -8,
  },
  overlayBtn: {
    width: 48,
    height: 48,
    backgroundColor: Colors.dark.shadowLight,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.dark.badge,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: Typography.serif,
    color: Colors.dark.text,
    fontWeight: 'bold',
  },
  spacer: {
    width: 24,
  },
  overlaySpacer: {
    width: 48,
  },
});

