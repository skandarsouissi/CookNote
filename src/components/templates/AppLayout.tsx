import type { PropsWithChildren, ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader, type AppHeaderAction } from '@/components/organisms/AppHeader';
import { useTheme } from '@/hooks/useTheme';

export interface AppLayoutProps extends PropsWithChildren {
  title: string;
  subtitle?: string;
  headerAction?: AppHeaderAction;
  footer?: ReactNode;
  showHeader?: boolean;
}

export function AppLayout({
  title,
  subtitle,
  headerAction,
  footer,
  showHeader = true,
  children,
}: AppLayoutProps) {
  const { mode, theme } = useTheme();
  return (
    <SafeAreaView
      edges={['top', 'right', 'bottom', 'left']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <StatusBar
        barStyle={mode === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={theme.colors.background}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <View style={styles.flex}>
          {showHeader ? (
            <AppHeader title={title} subtitle={subtitle} action={headerAction} />
          ) : null}
          <ScrollView
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.content}>
            {children}
            {footer}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    gap: 16,
    paddingBottom: 24,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
});
