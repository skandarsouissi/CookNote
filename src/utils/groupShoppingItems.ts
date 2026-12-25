import type { ShoppingEntry } from '../store/useShoppingStore';

export interface ShoppingSection {
  key: string;
  title: string;
  data: ShoppingEntry[];
}

export function groupShoppingItems(items: ShoppingEntry[]): ShoppingSection[] {
  const sections = new Map<string, ShoppingSection>();
  items.forEach((item) => {
    const section = sections.get(item.recipeId);
    if (section === undefined) {
      sections.set(item.recipeId, {
        key: item.recipeId,
        title: item.recipeTitle,
        data: [item],
      });
    } else {
      section.data.push(item);
    }
  });
  return Array.from(sections.values());
}
