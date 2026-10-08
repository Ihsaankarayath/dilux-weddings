import { test, expect } from "bun:test";
import { wrapMarqueePosition } from "./testimonial-motion";

test("wraps at the measured height, retaining fractional overshoot", () => {
  expect(wrapMarqueePosition(1449.25, 1.5, 1450.125)).toBe(0.625);
});
test("handles cycles containing unequal card heights and their gaps", () => {
  const measuredHeight = 650 + 56 + 859 + 56;
  expect(wrapMarqueePosition(measuredHeight - 2, 5, measuredHeight)).toBe(3);
});
test("pausing preserves the current position", () => {
  expect(wrapMarqueePosition(321.5, 0, 1621)).toBe(321.5);
});