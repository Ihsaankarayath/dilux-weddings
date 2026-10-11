import { test, expect } from "bun:test";
import { rotatePackage, includesGazette, adjustSelection, quoteText } from "./packages";
test("right swipe brings Grand from the left to the center", () => { expect(rotatePackage(0, "right")).toBe(2); });
test("left swipe brings Signature from the right to the center", () => { expect(rotatePackage(0, "left")).toBe(1); });
test("Essential never includes the free gift", () => { expect(includesGazette("essential")).toBe(false); });
test("Signature includes the free gift", () => { expect(includesGazette("signature")).toBe(true); });
test("Grand includes the free gift", () => { expect(includesGazette("grand")).toBe(true); });
test("stepper cannot exceed its tier limits", () => { expect(adjustSelection(2, 1, [1, 2, 1])).toBe(2); expect(adjustSelection(1, -1, [1, 2, 1])).toBe(1); });
test("quote contains all selected values and the complimentary gift", () => { const text = quoteText("Signature", { photographers: 3, hours: 9, photos: 450, film: false }, true); expect(text).toContain("Photographers: 3"); expect(text).toContain("9 hours"); expect(text).toContain("450"); expect(text).toContain("film: No"); expect(text).toContain("complimentary Keepsake Print Edition"); });