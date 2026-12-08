/**
 * Our photographs (ASSETS.md) for the React Bits Imageworks components. The template drew from
 * Unsplash; every image here is a Midstream photo in public/media.
 */
export const PHOTOS = [
  "home-exterior",
  "services/plumbing-geysers",
  "services/standard-designs",
  "services/electrical",
  "services/child-safe",
  "services/study-corner",
  "film-5-done",
  "services/pool-equipment",
  "services/solar",
  "services/move-in",
  "services/roof-gutters",
  "services/gate-garage-motors",
  "services/air-conditioning",
  "services/painting",
  "services/water",
  "services/handyman",
  "services/home-manual",
  "services/holiday-watch",
  "services/play-equipment",
  "services/ageing-in-place",
  "step-2-arrive",
  "step-3-work",
  "services/compliance-certificates",
  "services/appliances",
  "services/design-consult",
  "film-1-hook",
  "film-2-message",
  "services/workshops",
  "services/junior-fixers",
] as const;

export type PhotoId = (typeof PHOTOS)[number];

/** Small sizes (the 3D arc and helix textures, avatars) use 560px thumbnails in media/thumbs. */
export function photoUrl(id: PhotoId, size = 640): string {
  return size <= 640 ? `/media/thumbs/${id}.jpg` : `/media/${id}.jpg`;
}

export function photoSrc(id: PhotoId, w = 2000, h = w): string {
  return Math.max(w, h) <= 640 ? `/media/thumbs/${id}.jpg` : `/media/${id}.jpg`;
}
