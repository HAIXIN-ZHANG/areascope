export type ParkingType = "none" | "exclusive" | "unknown";
export function amounts(text: string): number[];
export function matchesGuide(text: string, aud: number, selection?: number): boolean;
export function parkingType(text: string): ParkingType;
export function parkingConflict(types: ParkingType[]): boolean;
export function priceRange(text: string): string | undefined;
export function isRange(text: string): boolean;
export function matchesStoredGuide(text: string, aud: number, selection?: number): boolean;
