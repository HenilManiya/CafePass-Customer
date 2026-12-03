import type { ReactNode } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';

interface StatusStateProps {
  loading?: boolean;
  icon?: ReactNode;
  title?: string;
  subtitle?: string;
}

/**
 * Shared centered loading indicator or empty state view.
 */
export function StatusState({ loading = false, icon, title, subtitle }: StatusStateProps) {
  if (loading) {
    return (
      <View style={styles.centerContent}>
        <ActivityIndicator size="large" color={Colors.dark.primary} />
      </View>
    );
  }

  return (
    <View style={styles.centerContent}>
      {icon}
      {title && <Text style={styles.emptyText}>{title}</Text>}
      {subtitle && <Text style={styles.emptySubtext}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  emptyText: {
    color: Colors.dark.text,
    fontSize: 18,
    marginTop: 16,
    fontFamily: Typography.serif,
    fontWeight: 'bold',
  },
  emptySubtext: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
});

