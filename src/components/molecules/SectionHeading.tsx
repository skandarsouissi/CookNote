import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/atoms/AppText';

export interface SectionHeadingProps {
  title: string;
  detail?: string;
}

export function SectionHeading({ title, detail }: SectionHeadingProps) {
  return (
    <View style={styles.container}>
      <AppText variant="title">{title}</AppText>
      {detail ? <AppText variant="caption">{detail}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 4,
  },
});
