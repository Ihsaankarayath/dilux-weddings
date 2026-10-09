/** All columns share the same visual velocity, independent of content height. */
export const TESTIMONIAL_SPEED_PX_PER_SECOND = 28;

/** A pixel-based loop works with unequal cards and fractional layout heights. */
export function wrapMarqueePosition(position: number, distance: number, cycleHeight: number) {
  if (cycleHeight <= 0) return 0;
  return ((position + distance) % cycleHeight + cycleHeight) % cycleHeight;
}