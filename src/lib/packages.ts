export type PackageId = "essential" | "signature" | "grand";
export type Selections = { photographers: number; hours: number; photos: number; film: boolean };
export type NumericField = "photographers" | "hours" | "photos";
export type TierLimits = Record<NumericField, [number, number, number]>;
export const PACKAGE_SLOTS = [
  { x: -187.5, y: 10, rot: -16, scale: 0.86, z: 2, origin: "top center" },
  { x: 0, y: -10, rot: 0, scale: 1, z: 3, origin: "center" },
  { x: 187.5, y: 10, rot: 16, scale: 0.86, z: 2, origin: "top center" },
] as const;
export type PackageSlot = (typeof PACKAGE_SLOTS)[number];

function responsiveOffset(value: number, pixelLimit: number, cqwLimit: number) {
  if (value === 0) return "0px";
  const ratio = Math.abs(value) / pixelLimit;
  const cqw = `${(cqwLimit * ratio).toFixed(4)}cqw`;
  const offset = `min(${Math.abs(value)}px, ${cqw})`;
  return value < 0 ? `calc(0px - ${offset})` : offset;
}

export function packageTransform(slot: PackageSlot) {
  const x = responsiveOffset(slot.x, 187.5, 31.8);
  const y = responsiveOffset(slot.y, 10, 1.8261);
  return `translate(-50%,-50%) translate(${x}, ${y}) rotate(${slot.rot}deg) scale(${slot.scale})`;
}

export const PACKAGES: { id: PackageId; name: string; defaults: Selections; limits: TierLimits }[] = [
  { id: "essential", name: "Essential", defaults: { photographers: 1, hours: 6, photos: 200, film: false }, limits: { photographers: [1, 2, 1], hours: [3, 6, 1], photos: [150, 300, 50] } },
  { id: "signature", name: "Signature", defaults: { photographers: 2, hours: 8, photos: 400, film: true }, limits: { photographers: [1, 3, 1], hours: [6, 10, 1], photos: [300, 600, 50] } },
  { id: "grand", name: "Grand", defaults: { photographers: 3, hours: 12, photos: 800, film: true }, limits: { photographers: [2, 5, 1], hours: [8, 14, 1], photos: [500, 1000, 50] } },
];
export function rotatePackage(index: number, direction: "left" | "right") { return (index + (direction === "left" ? 1 : 2)) % 3; }
export function includesGazette(id: PackageId) { return id !== "essential"; }
export function adjustSelection(value: number, change: number, limits: [number, number, number]) { return Math.min(limits[1], Math.max(limits[0], value + change * limits[2])); }
export function clampSelections(selections: Selections, limits: TierLimits): Selections {
  return {
    photographers: Math.min(limits.photographers[1], Math.max(limits.photographers[0], selections.photographers)),
    hours: Math.min(limits.hours[1], Math.max(limits.hours[0], selections.hours)),
    photos: Math.min(limits.photos[1], Math.max(limits.photos[0], selections.photos)),
    film: selections.film,
  };
}
export function quoteText(name: string, selections: Selections, gift: boolean) {
  return `Hello Dilux Weddings, I would like a quote for the ${name} package.\n\nPhotographers: ${selections.photographers}\nCoverage: ${selections.hours} hours\nEdited photos: ${selections.photos}\nCinematic highlight film: ${selections.film ? "Yes" : "No"}${gift ? "\nThe Wedding Gazette: complimentary Keepsake Print Edition" : ""}\n\nPlease share availability and a personalized quote. Thank you.`;
}
