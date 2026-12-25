import type { PropsWithChildren, ReactNode } from 'react';
import {
  Animated,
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
import { useScreenFade } from '@/hooks/useScreenFade';

export interface AppLayoutProps extends PropsWithChildren {
  title: string;
  subtitle?: string;
  headerAction?: AppHeaderAction;
  footer?: ReactNode;
  showHeader?: boolean;
  scroll?: boolean;
}

export function AppLayout({
  title,
  subtitle,
  headerAction,
  footer,
  showHeader = true,
  scroll = true,
  children,
}: AppLayoutProps) {
  const { mode, theme } = useTheme();
  const opacity = useScreenFade();
  return (
    <SafeAreaView
      edges={['top', 'right', 'bottom', 'left']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <StatusBar
        barStyle={mode === 'dark' ? 'light-content' : 'dark-content'}
      />
      <Animated.View style={[styles.flex, { opacity }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <View style={styles.flex}>
          {showHeader ? (
            <AppHeader title={title} subtitle={subtitle} action={headerAction} />
          ) : null}
          {scroll ? (
            <ScrollView
              keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.content}>
              {children}
              {footer}
            </ScrollView>
          ) : (
            <View style={[styles.flex, styles.content]}>
              {children}
              {footer}
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
      </Animated.View>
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
    alignSelf: 'center',
    width: '100%',
    maxWidth: 760,
    paddingBottom: 24,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
});
