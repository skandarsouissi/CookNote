import { useMemo } from 'react';
import { Alert, Pressable, SectionList, StyleSheet, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { SectionHeading } from '@/components/molecules/SectionHeading';
import { EmptyState } from '@/components/organisms/EmptyState';
import { AppLayout } from '@/components/templates/AppLayout';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import {
  selectShoppingItems,
  selectShoppingProgress,
  useShoppingStore,
  type ShoppingEntry,
} from '@/store/useShoppingStore';
import { groupShoppingItems, type ShoppingSection } from '@/utils/groupShoppingItems';
import { formatQuantity } from '@/utils/scaleQuantity';

export function ShoppingScreen() {
  const { theme } = useTheme();
  const userId = useAuthStore((state) => state.user?.id ?? '');
  const { items, toggleChecked, removeChecked, clear } = useShoppingStore(
    useShallow((state) => ({
      items: selectShoppingItems(state, userId),
      toggleChecked: state.toggleChecked,
      removeChecked: state.removeChecked,
      clear: state.clear,
    })),
  );
  const { bought, total } = useShoppingStore(
    useShallow((state) => selectShoppingProgress(state, userId)),
  );
  const sections = useMemo(() => groupShoppingItems(items), [items]);

  const confirmClear = () => {
    Alert.alert('Vider la liste ?', 'Tous les articles de cette liste seront supprimés.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Tout vider', style: 'destructive', onPress: () => clear(userId) },
    ]);
  };

  return (
    <AppLayout title="Courses" showHeader={false} scroll={false}>
      <SectionList<ShoppingEntry, ShoppingSection>
        style={styles.list}
        contentContainerStyle={styles.content}
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <AppText variant="display" accessibilityRole="header">Courses</AppText>
            <AppText variant="caption">Ta liste de cuisine, organisée par recette.</AppText>
            <SectionHeading title={`${bought} / ${total} articles achetés`} />
            <AppButton
              title="Supprimer les cochés"
              variant="secondary"
              disabled={bought === 0}
              onPress={() => removeChecked(userId)}
            />
            <AppButton
              title="Tout vider"
              variant="secondary"
              disabled={total === 0}
              onPress={confirmClear}
            />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            title="Liste vide"
            message="Ajoute les ingrédients depuis le détail d’une recette."
          />
        }
        renderSectionHeader={({ section }) => (
          <AppText variant="title" style={styles.sectionTitle}>{section.title}</AppText>
        )}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="checkbox"
            accessibilityLabel={`${formatQuantity(item.quantity)} ${item.unit} ${item.name}`}
            accessibilityState={{ checked: item.isChecked }}
            onPress={() => toggleChecked(userId, item.id)}
            style={[styles.item, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
            <View style={[styles.checkbox, { borderColor: theme.colors.primary }]}>
              {item.isChecked ? <AppText style={styles.checkMark}>✓</AppText> : null}
            </View>
            <AppText style={[styles.itemText, item.isChecked && styles.checkedText]}>
              {formatQuantity(item.quantity)} {item.unit} {item.name}
            </AppText>
          </Pressable>
        )}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    gap: 10,
    paddingBottom: 16,
  },
  header: {
    gap: 12,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 20,
    paddingVertical: 6,
  },
  item: {
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    minHeight: 56,
    padding: 12,
  },
  checkbox: {
    alignItems: 'center',
    borderRadius: 5,
    borderWidth: 2,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  checkMark: {
    fontWeight: '700',
  },
  itemText: {
    flex: 1,
  },
  checkedText: {
    textDecorationLine: 'line-through',
  },
});
