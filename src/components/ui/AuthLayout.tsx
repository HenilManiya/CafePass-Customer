import { useState, type ReactNode } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AnimatedView as MotiView } from '@/components/ui/AnimatedView';
import { CafePassLogo } from '@/components/CafePassLogo';
import { LinearGradient } from '@/components/LinearGradient';
import { ErrorAlert } from '@/components/ui/ErrorAlert';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';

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
  const [logoSize] = useState(() =>
    Math.min(Dimensions.get('window').height * logoScale, maxLogoSize)
  );
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      enabled={Platform.OS !== 'web'}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'android' ? 30 : 0}
      style={styles.keyboardContainer}
    >
      <LinearGradient
        colors={[Colors.dark.background, Colors.dark.hex_2e1911]}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 32) },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === 'web' ? 'none' : 'on-drag'}
        showsVerticalScrollIndicator={false}
      >
        <MotiView
          from={{ opacity: 0, translateY: -20 }}
          animate={{ opacity: 1, translateY: 0 }}
          style={styles.headerContainer}
        >
          <View style={styles.logoWrapper}>
            <CafePassLogo size={logoSize} />
          </View>
          <Text style={styles.appName}>{title}</Text>
          <Text style={styles.appSubtitle}>{subtitle}</Text>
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
    backgroundColor: Colors.dark.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logoWrapper: {
    marginBottom: 8,
    alignItems: 'center',
    justifyContent: 'center',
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
    marginTop: 4,
    textAlign: 'center',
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
