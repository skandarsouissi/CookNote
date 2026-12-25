import { formatQuantity, scaleQuantity } from '../src/utils/scaleQuantity';

test('scales quantities from the two-person reference', () => {
  expect(scaleQuantity(60, 1)).toBe(30);
  expect(scaleQuantity(60, 2)).toBe(60);
  expect(scaleQuantity(60, 8)).toBe(240);
  expect(scaleQuantity(1, 3)).toBe(1.5);
});

test('supports an explicit reference serving count', () => {
  expect(scaleQuantity(100, 6, 4)).toBe(150);
});

test.each([
  [10, 0, 2],
  [10, 9, 2],
  [10, 1.5, 2],
  [-1, 2, 2],
  [Number.NaN, 2, 2],
  [10, 2, 0],
])('rejects invalid quantities or servings', (quantity, servings, base) => {
  expect(() => scaleQuantity(quantity, servings, base)).toThrow(RangeError);
});

test('formats fractional quantities in French', () => {
  expect(formatQuantity(1.5)).toBe('1,5');
});
