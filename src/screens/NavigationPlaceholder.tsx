import type { ReactNode } from 'react';
import { View } from 'react-native';

import { AppLayout } from '@/components/templates/AppLayout';
import { AppText } from '@/components/atoms/AppText';
import { EmptyState } from '@/components/organisms/EmptyState';

export interface NavigationPlaceholderProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function NavigationPlaceholder({
  title,
  description,
  action,
}: NavigationPlaceholderProps) {
  return (
    <AppLayout title={title} showHeader={false}>
      <View style={{ gap: 16 }}>
        <AppText variant="display" accessibilityRole="header">{title}</AppText>
        <EmptyState title={title === 'Carnet' ? 'Ton carnet de cuisine' : 'Détails'} message={description} />
        {action}
      </View>
    </AppLayout>
  );
}
