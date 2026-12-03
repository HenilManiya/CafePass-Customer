import { ActivityIndicator, TouchableOpacity, Text, StyleSheet, TouchableOpacityProps } from 'react-native';
import { ArrowRight } from '@/components/Icon';
import { Colors } from '@/constants/Colors';

interface AuthButtonProps extends TouchableOpacityProps {
  title: string;
  loading?: boolean;
  loadingText?: string;
}

/**
 * Shared primary CTA button for authentication screens.
 */
export function AuthButton({
  title,
  loading = false,
  loadingText,
  style,
  ...props
}: AuthButtonProps) {
  return (
    <TouchableOpacity
      disabled={loading}
      style={[styles.primaryButton, loading && styles.buttonDisabled, style]}
      {...props}
    >
      {loading && !loadingText ? (
        <ActivityIndicator color={Colors.dark.dark} size="small" />
      ) : (
        <>
          <Text style={styles.primaryButtonText}>
            {loading ? loadingText : title}
          </Text>
          {!loading && <ArrowRight size={18} color={Colors.dark.dark} />}
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  primaryButton: {
    backgroundColor: Colors.dark.primary,
    minHeight: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    gap: 8,
    shadowColor: Colors.dark.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  primaryButtonText: {
    color: Colors.dark.dark,
    fontWeight: 'bold',
    fontSize: 15,
  },
});
