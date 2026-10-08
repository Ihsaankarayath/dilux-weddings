/** A pixel-based loop works with unequal cards and fractional layout heights. */
export function wrapMarqueePosition(position: number, distance: number, cycleHeight: number) {
  if (cycleHeight <= 0) return 0;
  return ((position + distance) % cycleHeight + cycleHeight) % cycleHeight;
}