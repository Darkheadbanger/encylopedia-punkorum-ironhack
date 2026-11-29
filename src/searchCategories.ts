import type { BandInterface } from "./types";

// Which fields each option of the search dropdown looks in.

/** Every field a category searches, as plain text, for one band. */
export const SEARCH_CATEGORIES = {
  // The default is broad on purpose: name, genres and label.
  bands: {
    label: "Bands",
    fields: (band: BandInterface) => [band.name, band.label ?? "", ...band.genre],
  },
  genres: {
    label: "Music Genre",
    fields: (band: BandInterface) => band.genre,
  },
  themes: {
    label: "Themes",
    fields: (band: BandInterface) => [band.themes ?? ""],
  },
  albums: {
    label: "Albums Title",
    fields: (band: BandInterface) => (band.albums ?? []).map((album) => album.title),
  },
  labels: {
    label: "Label",
    fields: (band: BandInterface) => [band.label ?? ""],
  },
  artists: {
    label: "Artist",
    fields: (band: BandInterface) => (band.members ?? []).map((member) => member.name),
  },
} as const;

export type SearchCategory = keyof typeof SEARCH_CATEGORIES;

export const DEFAULT_CATEGORY: SearchCategory = "bands";

/** Where Google is sent when someone picks it. Not a category: it leaves. */
export const GOOGLE = "google";

export const isSearchCategory = (value: string | null): value is SearchCategory =>
  value !== null && value in SEARCH_CATEGORIES;

/** Does this band match what was typed, in the fields that category covers? */
export const matchesIn = (band: BandInterface, term: string, category: SearchCategory) =>
  SEARCH_CATEGORIES[category]
    .fields(band)
    .join(" ")
    .toLowerCase()
    .includes(term);
