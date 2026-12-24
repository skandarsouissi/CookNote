import type { ReactNode } from 'react';
import { View } from 'react-native';

import { AppLayout } from '@/components/templates/AppLayout';
import { AppText } from '@/components/atoms/AppText';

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
        <AppText>{description}</AppText>
        {action}
      </View>
    </AppLayout>
  );
}
