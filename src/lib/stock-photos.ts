/**
 * Illustrative stock photos served from the Unsplash CDN under the Unsplash License. They are
 * not photos of the campus; replace an entry's `src` with a real campus photo when one exists.
 * Credits are listed in the public footer and in `docs/images.md`.
 */
export const stockPhotos = {
  campus: {
    src: "https://images.unsplash.com/photo-1789886797928-80f4abdf2744",
    author: "avansear",
    profile: "https://unsplash.com/@avansear",
  },
  reporting: {
    src: "https://images.unsplash.com/photo-1777256005646-289df314bd3b",
    author: "Anton Ryazanov",
    profile: "https://unsplash.com/@antonioxyz",
  },
  maintenance: {
    src: "https://images.unsplash.com/photo-1595856898575-9d187bd32fd6",
    author: "Антон Дмитриев",
    profile: "https://unsplash.com/@ehmitrich",
  },
  tracking: {
    src: "https://images.unsplash.com/photo-1486403184395-fc4990866136",
    author: "Luke Porter",
    profile: "https://unsplash.com/@lukeporter",
  },
  dog: {
    src: "https://images.unsplash.com/photo-1700893945560-f1e4f3513e33",
    author: "Absar Pathan",
    profile: "https://unsplash.com/@a_snapper",
  },
  cat: {
    src: "https://images.unsplash.com/photo-1604675223954-b1aabd668078",
    author: "Daniel Mačura",
    profile: "https://unsplash.com/@daniel_macura",
  },
  kitten: {
    src: "https://images.unsplash.com/photo-1560114928-40f1f1eb26a0",
    author: "Andriyko Podilnyk",
    profile: "https://unsplash.com/@andriyko",
  },
} as const satisfies Record<
  string,
  { src: `https://images.unsplash.com/${string}`; author: string; profile: string }
>;

export type StockPhotoKey = keyof typeof stockPhotos;

/**
 * Builds an Unsplash CDN URL for the requested width. Unsplash resizes and picks AVIF or WebP
 * itself, so these images skip the Next.js optimizer and its cache.
 */
export function stockPhotoUrl(
  src: string,
  { width, quality = 70, aspect }: { width: number; quality?: number; aspect?: number },
) {
  const url = new URL(src);
  url.searchParams.set("auto", "format");
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality));
  if (aspect) {
    url.searchParams.set("fit", "crop");
    url.searchParams.set("h", String(Math.round(width / aspect)));
  } else {
    url.searchParams.set("fit", "max");
  }
  return url.href;
}
