import { type ReactNode } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AnimatedView as MotiView } from '@/components/ui/AnimatedView';
import { CafePassLogo } from '@/components/CafePassLogo';
import { ErrorAlert } from '@/components/ui/ErrorAlert';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useScreenSize } from '@/hooks/useScreenSize';

interface AuthLayoutProps {
  title: ReactNode;
  subtitle: string;
  serverError: string;
  footerPrompt: string;
  footerActionLabel: string;
  onFooterPress: () => void;
  footerLinkId?: string;
  logoScale?: number;
  maxLogoSize?: number;
  children: ReactNode;
}

/**
 * Shared layout shell for authentication screens (header, card, error banner, and footer switch).
 */
export function AuthLayout({
  title,
  subtitle,
  serverError,
  footerPrompt,
  footerActionLabel,
  onFooterPress,
  footerLinkId,
  logoScale = 0.1,
  maxLogoSize = 74,
  children,
}: AuthLayoutProps) {
  const { height, isCompactW, isCompactH } = useScreenSize();
  const logoSize = Math.min(height * logoScale, isCompactH ? maxLogoSize * 0.85 : maxLogoSize);
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      enabled={Platform.OS !== 'web'}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'android' ? 30 : 0}
      style={styles.keyboardContainer}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          isCompactW && { paddingHorizontal: '4%' },
          {
            paddingTop: Math.max(insets.top + 16, 20),
            paddingBottom: Math.max(insets.bottom + 20, 24),
          },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === 'web' ? 'none' : 'on-drag'}
        showsVerticalScrollIndicator={false}
      >
        <MotiView
          from={{ opacity: 0, translateY: -20 }}
          animate={{ opacity: 1, translateY: 0 }}
          style={[styles.headerContainer, isCompactH && { marginBottom: 14 }]}
        >
          <View style={styles.logoWrapper}>
            <CafePassLogo size={isCompactW ? Math.min(logoSize, 48) : Math.min(logoSize, 56)} />
          </View>
          <View style={styles.headerTextCol}>
            <Text style={[styles.appName, isCompactW && { fontSize: 26 }]}>{title}</Text>
            <Text style={[styles.appSubtitle, isCompactW && { fontSize: 12 }]}>{subtitle}</Text>
          </View>
        </MotiView>

        <MotiView
          from={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          style={styles.card}
        >
          <ErrorAlert error={serverError} />
          {children}
        </MotiView>

        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 300 }}
          style={styles.footer}
        >
          <TouchableOpacity id={footerLinkId} onPress={onFooterPress} style={styles.switchButton}>
            <Text style={styles.switchText}>
              {footerPrompt}
              <Text style={styles.switchHighlight}>{footerActionLabel}</Text>
            </Text>
          </TouchableOpacity>
        </MotiView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: '5%',
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    marginBottom: 20,
  },
  logoWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextCol: {
    flexShrink: 1,
    alignItems: 'flex-start',
  },
  appName: {
    fontSize: 26,
    fontFamily: Typography.serif,
    color: Colors.dark.text,
    fontWeight: 'bold',
  },
  appSubtitle: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    marginTop: 2,
    textAlign: 'left',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    backgroundColor: Colors.dark.cardBackground,
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.dark.borderSubtle,
    shadowColor: Colors.dark.background,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  footer: {
    alignItems: 'center',
    marginTop: 18,
  },
  switchButton: {
    padding: 8,
  },
  switchText: {
    color: Colors.dark.muted,
    fontSize: 13,
  },
  switchHighlight: {
    color: Colors.dark.primary,
    fontWeight: 'bold',
  },
});
