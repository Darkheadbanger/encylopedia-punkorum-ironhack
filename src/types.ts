// The types shared by the whole frontend.

/** The kinds of release an encyclopedia tracks, as on Encyclopaedia Metallum. */
export const RELEASE_TYPES = [
  "Full-length",
  "EP",
  "Single",
  "Demo",
  "Live album",
  "Compilation",
  "Split",
  "Video",
  "Boxed set",
  "Bootleg",
] as const;

export type ReleaseType = (typeof RELEASE_TYPES)[number];

/** The tabs of the discography, and which release types each one shows.
 *  "Complete" shows everything, so it has no list. */
export const DISCOGRAPHY_FILTERS = {
  Complete: null,
  Main: ["Full-length", "EP"],
  Lives: ["Live album", "Bootleg"],
  Demos: ["Demo"],
  Misc: ["Single", "Compilation", "Split", "Video", "Boxed set"],
} satisfies Record<string, readonly ReleaseType[] | null>;

export type DiscographyFilter = keyof typeof DISCOGRAPHY_FILTERS;

export interface AlbumInterface {
  title: string;
  year: string;
  /** A plain string: an imported release can have a type we do not list. */
  type: string;
}

export interface MemberInterface {
  name: string;
  instrument: string;
  period: string;
  /** Other bands this musician played in — shown under their name. */
  otherBands?: string[];
}

/** Where a band's data came from. Both kinds are editable. */
export type BandSource = "manual" | "musicbrainz";

/** A band, as our API returns it. */
export interface BandInterface {
  id: string;
  source: BandSource;
  /** Only on an imported band. */
  musicBrainzId?: string;
  /** The id of the member who created the band. Absent on the initial data:
   *  only an admin can change those. */
  createdBy?: string;
  name: string;
  country: string;
  location: string;
  status: string;
  formed: string;
  disbanded: string | null;
  genre: string[];
  disambiguation: string;
  image: string | null;
  albums?: AlbumInterface[];
  members?: MemberInterface[];
  type: string;
  description?: string;
  /** Lyrical themes, as Encyclopaedia Metallum lists them. */
  themes?: string;
  label?: string;
}

/** What the add/update forms keep in state: every field is a string, like the inputs. */
export interface BandFormDataInterface {
  name: string;
  image: string;
  country: string;
  location: string;
  status: string;
  formed: string;
  disbanded: string;
  genre: string;
  type: string;
  disambiguation: string;
  description: string;
  themes: string;
  label: string;
}

/** `setBands` as React types it, so children can update the list. */
export type SetBands = React.Dispatch<React.SetStateAction<BandInterface[]>>;

/** A logged-in account, as /auth/verify describes it. Never holds the password. */
export interface AuthUserInterface {
  id: string;
  email: string;
  username: string;
  /** An admin can change every band; a member only the bands they created. */
  role: "member" | "admin";
}

/** The author of a review: only the username, never the email. */
export interface ReviewAuthorInterface {
  id: string;
  username: string;
}

/** A review: only its author can edit or delete it (403 for anyone else). */
export interface ReviewInterface {
  id: string;
  content: string;
  rating: number;
  author: ReviewAuthorInterface;
  /** The band's id. */
  band: string;
  createdAt: string;
  updatedAt: string;
}

/** What the review form sends. The author comes from the token, never from here. */
export interface ReviewPayloadInterface {
  band: string;
  rating: number;
  content: string;
}

export interface AccountInformationInterface { email: string; password: string; username: string }

export interface CredentialsInterface { email: string; password: string };