import { v7 } from "uuid";

import type { mediaKinds } from "@/server/db/schema/media";

export type MediaBucket = "public" | "private";
export type MediaKind = (typeof mediaKinds)[number];

export const MEDIA_CONTENT_TYPES = ["image/webp", "image/jpeg"] as const;
export type MediaContentType = (typeof MEDIA_CONTENT_TYPES)[number];
export const MAX_MEDIA_BYTES = 2.5 * 1024 * 1024;
export const MIN_MEDIA_BYTES = 12;
export const MAX_MEDIA_DIMENSION = 4096;

export const mediaLimits = {
  report_before: 4,
  report_after: 4,
  pet_gallery: 10,
} as const satisfies Record<MediaKind, number>;

export function isSupportedMediaContentType(value: string): value is MediaContentType {
  return value === "image/webp" || value === "image/jpeg";
}

export function bucketForKind(kind: MediaKind): MediaBucket {
  return kind === "pet_gallery" ? "public" : "private";
}

function extensionForContentType(contentType: MediaContentType) {
  return contentType === "image/jpeg" ? "jpg" : "webp";
}

/** Keys are immutable, unguessable and grouped by the entity (or reserved draft) id. */
export function buildMediaKey(
  kind: MediaKind,
  entityId: string,
  objectId: string = v7(),
  contentType: MediaContentType = "image/webp",
) {
  const prefix = kind === "pet_gallery" ? "pets" : "reports";
  return `${prefix}/${entityId}/${objectId}.${extensionForContentType(contentType)}`;
}

const RIFF = [0x52, 0x49, 0x46, 0x46];
const WEBP = [0x57, 0x45, 0x42, 0x50];
const JPEG = [0xff, 0xd8, 0xff];

/** Checks the `RIFF....WEBP` container signature of the first 12 bytes. */
export function isWebpSignature(bytes: Uint8Array) {
  if (bytes.length < 12) return false;
  return (
    RIFF.every((value, index) => bytes[index] === value) &&
    WEBP.every((value, index) => bytes[index + 8] === value)
  );
}

/** Checks the JPEG SOI + marker prefix (`FF D8 FF`). */
export function isJpegSignature(bytes: Uint8Array) {
  if (bytes.length < 3) return false;
  return JPEG.every((value, index) => bytes[index] === value);
}

/** Confirms that the leading bytes match the declared image content type. */
export function hasValidImageSignature(contentType: string, bytes: Uint8Array) {
  if (contentType === "image/webp") return isWebpSignature(bytes);
  if (contentType === "image/jpeg") return isJpegSignature(bytes);
  return false;
}

export function isAcceptableUpload(file: { contentType: string; size: number }) {
  return (
    isSupportedMediaContentType(file.contentType) &&
    Number.isInteger(file.size) &&
    file.size >= MIN_MEDIA_BYTES &&
    file.size <= MAX_MEDIA_BYTES
  );
}
