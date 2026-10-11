export type PackageId = "essential" | "signature" | "grand";
export type Selections = { photographers: number; hours: number; photos: number; film: boolean };
export type NumericField = "photographers" | "hours" | "photos";
export const PACKAGES: { id: PackageId; name: string; defaults: Selections; limits: Record<NumericField, [number, number, number]> }[] = [
  { id: "essential", name: "Essential", defaults: { photographers: 1, hours: 6, photos: 200, film: false }, limits: { photographers: [1, 2, 1], hours: [4, 8, 1], photos: [100, 400, 50] } },
  { id: "signature", name: "Signature", defaults: { photographers: 2, hours: 8, photos: 400, film: true }, limits: { photographers: [1, 4, 1], hours: [6, 12, 1], photos: [200, 800, 50] } },
  { id: "grand", name: "Grand", defaults: { photographers: 3, hours: 12, photos: 800, film: true }, limits: { photographers: [2, 6, 1], hours: [8, 16, 1], photos: [400, 1200, 50] } },
];
export function rotatePackage(index: number, direction: "left" | "right") { return (index + (direction === "left" ? 1 : 2)) % 3; }
export function includesGazette(id: PackageId) { return id !== "essential"; }
export function adjustSelection(value: number, change: number, limits: [number, number, number]) { return Math.min(limits[1], Math.max(limits[0], value + change * limits[2])); }
export function quoteText(name: string, selections: Selections, gift: boolean) {
  return `Hello Dilux Weddings, I would like a quote for the ${name} package.\n\nPhotographers: ${selections.photographers}\nCoverage: ${selections.hours} hours\nEdited photos: ${selections.photos}\nCinematic highlight film: ${selections.film ? "Yes" : "No"}${gift ? "\nThe Wedding Gazette: complimentary Keepsake Print Edition" : ""}\n\nPlease share availability and a personalized quote. Thank you.`;
}