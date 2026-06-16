import type { Trip } from "./trip.types";

const KEY = "wanderly.trips";

export function getSavedTrips(): Trip[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "[]") as Trip[];
  } catch {
    return [];
  }
}

export function saveTrip(trip: Trip) {
  const trips = getSavedTrips().filter((t) => t.id !== trip.id);
  trips.unshift(trip);
  window.localStorage.setItem(KEY, JSON.stringify(trips.slice(0, 20)));
}

export function deleteTrip(id: string) {
  const trips = getSavedTrips().filter((t) => t.id !== id);
  window.localStorage.setItem(KEY, JSON.stringify(trips));
}
