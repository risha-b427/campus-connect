import { getSpots, type ApiSpot } from "@/shared/lib/api";

export type SpotType =
  | "Cafe"
  | "Library"
  | "University Housing"
  | "Restaurant"
  | "Outdoor"
  | "Lounge";

// One item from GET /api/spots (see backend/docs/routes/spots.md), with
// spotType narrowed to the six types the database allows so filters can use it.
export type Spot = Omit<ApiSpot, "spotType"> & { spotType: SpotType };

// The backend only returns these six types (the database enforces it).
export function fetchSpots(): Promise<Spot[]> {
  return getSpots() as Promise<Spot[]>;
}
