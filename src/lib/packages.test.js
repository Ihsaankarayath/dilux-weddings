import { test, expect } from "bun:test";
import { PACKAGES, PACKAGE_SLOTS, packageTransform, rotatePackage, includesGazette, adjustSelection, clampSelections, quoteText } from "./packages";

test("package slots match the uploaded reference values and transform origins", () => {
  expect(PACKAGE_SLOTS).toEqual([
    { x: -187.5, y: 10, rot: -16, scale: 0.86, z: 2, origin: "top center" },
    { x: 0, y: -10, rot: 0, scale: 1, z: 3, origin: "center" },
    { x: 187.5, y: 10, rot: 16, scale: 0.86, z: 2, origin: "top center" },
  ]);
});

test("package transforms use the reference order and proportional container offsets", () => {
  expect(packageTransform(PACKAGE_SLOTS[0])).toBe(
    "translate(-50%,-50%) translate(calc(0px - min(187.5px, 31.8cqw)), min(10px, 1.8261cqw)) rotate(-16deg) scale(0.86)",
  );
  expect(packageTransform(PACKAGE_SLOTS[1])).toBe("translate(-50%,-50%) translate(0px, calc(0px - min(10px, 1.8261cqw))) rotate(0deg) scale(1)");
  expect(packageTransform(PACKAGE_SLOTS[2])).toBe(
    "translate(-50%,-50%) translate(min(187.5px, 31.8cqw), min(10px, 1.8261cqw)) rotate(16deg) scale(0.86)",
  );
});

test("right swipe brings Grand from the left to the center", () => { expect(rotatePackage(0, "right")).toBe(2); });
test("left swipe brings Signature from the right to the center", () => { expect(rotatePackage(0, "left")).toBe(1); });
test("the reference's initial order centers Signature, and each swipe rotates one card", () => {
  expect(rotatePackage(1, "right")).toBe(0);
  expect(rotatePackage(1, "left")).toBe(2);
});
test("Essential never includes the free gift", () => { expect(includesGazette("essential")).toBe(false); });
test("Signature includes the free gift", () => { expect(includesGazette("signature")).toBe(true); });
test("Grand includes the free gift", () => { expect(includesGazette("grand")).toBe(true); });

test("Essential steppers stop at 1-2 photographers, 3-6 hours, 150-300 photos", () => {
  const limits = PACKAGES[0].limits;
  expect(adjustSelection(2, 1, limits.photographers)).toBe(2);
  expect(adjustSelection(1, -1, limits.photographers)).toBe(1);
  expect(adjustSelection(6, 1, limits.hours)).toBe(6);
  expect(adjustSelection(3, -1, limits.hours)).toBe(3);
  expect(adjustSelection(300, 1, limits.photos)).toBe(300);
  expect(adjustSelection(150, -1, limits.photos)).toBe(150);
  expect(adjustSelection(200, 1, limits.photos)).toBe(250);
});

test("Signature steppers stop at 1-3 photographers, 6-10 hours, 300-600 photos", () => {
  const limits = PACKAGES[1].limits;
  expect(adjustSelection(3, 1, limits.photographers)).toBe(3);
  expect(adjustSelection(1, -1, limits.photographers)).toBe(1);
  expect(adjustSelection(10, 1, limits.hours)).toBe(10);
  expect(adjustSelection(6, -1, limits.hours)).toBe(6);
  expect(adjustSelection(600, 1, limits.photos)).toBe(600);
  expect(adjustSelection(300, -1, limits.photos)).toBe(300);
});

test("Grand steppers stop at 2-5 photographers, 8-14 hours, 500-1000 photos", () => {
  const limits = PACKAGES[2].limits;
  expect(adjustSelection(5, 1, limits.photographers)).toBe(5);
  expect(adjustSelection(2, -1, limits.photographers)).toBe(2);
  expect(adjustSelection(14, 1, limits.hours)).toBe(14);
  expect(adjustSelection(8, -1, limits.hours)).toBe(8);
  expect(adjustSelection(1000, 1, limits.photos)).toBe(1000);
  expect(adjustSelection(500, -1, limits.photos)).toBe(500);
});

test("every tier default sits inside its own limits", () => {
  for (const tier of PACKAGES) {
    for (const key of ["photographers", "hours", "photos"]) {
      const [min, max] = tier.limits[key];
      expect(tier.defaults[key] >= min).toBe(true);
      expect(tier.defaults[key] <= max).toBe(true);
    }
  }
});

test("stale saved selections are clamped into the tier's limits", () => {
  const signature = PACKAGES[1];
  expect(clampSelections({ photographers: 9, hours: 2, photos: 1500, film: true }, signature.limits)).toEqual({ photographers: 3, hours: 6, photos: 600, film: true });
});

test("quote contains all selected values and the complimentary gift", () => { const text = quoteText("Signature", { photographers: 3, hours: 9, photos: 450, film: false }, true); expect(text).toContain("Photographers: 3"); expect(text).toContain("9 hours"); expect(text).toContain("450"); expect(text).toContain("film: No"); expect(text).toContain("complimentary Keepsake Print Edition"); });
