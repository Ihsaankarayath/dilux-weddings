export type PackageId = "essential" | "signature" | "grand";
export type Selections = { photographers: number; hours: number; photos: number; film: boolean };
export type NumericField = "photographers" | "hours" | "photos";
export type TierLimits = Record<NumericField, [number, number, number]>;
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
