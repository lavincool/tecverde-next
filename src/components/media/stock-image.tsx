"use client";

import Image from "next/image";

import { stockPhotos, stockPhotoUrl } from "@/lib/stock-photos";
import { media } from "@/messages/es-MX/media";

import type { StockPhotoKey } from "@/lib/stock-photos";
import type { ImageLoader } from "next/image";

const loaders = new Map<number, ImageLoader>();

/** Loaders are cached per aspect ratio so each image keeps a stable loader identity. */
function loaderFor(aspect = 0): ImageLoader {
  let loader = loaders.get(aspect);
  if (!loader) {
    loader = ({ src, width, quality }) =>
      stockPhotoUrl(src, {
        width,
        ...(quality ? { quality } : {}),
        ...(aspect ? { aspect } : {}),
      });
    loaders.set(aspect, loader);
  }
  return loader;
}

/**
 * Fills its positioned parent with an illustrative stock photo. Pass `decorative` when nearby
 * text already says what the photo shows.
 */
export function StockImage({
  photo,
  sizes,
  aspect,
  eager = false,
  decorative = false,
  className = "object-cover",
}: {
  photo: StockPhotoKey;
  sizes: string;
  /** Width divided by height of the crop, matching the container's aspect ratio. */
  aspect?: number;
  /** Loads the image right away with high priority, for the photo above the fold. */
  eager?: boolean;
  decorative?: boolean;
  className?: string;
}) {
  return (
    <Image
      alt={decorative ? "" : media.stock.alt[photo]}
      className={className}
      fill
      loader={loaderFor(aspect)}
      {...(eager ? { loading: "eager" as const, fetchPriority: "high" as const } : {})}
      quality={75}
      sizes={sizes}
      src={stockPhotos[photo].src}
    />
  );
}
