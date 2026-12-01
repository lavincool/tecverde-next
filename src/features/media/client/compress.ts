import type { MediaContentType } from "../keys";

export const FULL_LONG_EDGE = 1600;
export const WEBP_QUALITY = 0.82;
export const JPEG_QUALITY = 0.84;

export type PreparedPhoto = {
  blob: Blob;
  contentType: MediaContentType;
  width: number;
  height: number;
  dominantColor: string;
};

export class PhotoDecodeError extends Error {
  constructor(readonly reason: "decode" | "canvas" | "encode") {
    super(reason);
  }
}

export function fitWithin(width: number, height: number, longEdge: number) {
  const scale = Math.min(1, longEdge / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

const HEIC_MIME_TYPES = new Set([
  "image/heic",
  "image/heif",
  "image/heic-sequence",
  "image/heif-sequence",
]);

const HEIC_BRANDS = new Set([
  "heic",
  "heix",
  "hevc",
  "hevx",
  "heim",
  "heis",
  "hevm",
  "hevs",
  "mif1",
  "msf1",
]);

function ascii(bytes: Uint8Array, start: number, end: number) {
  let result = "";
  for (let index = start; index < end; index += 1) {
    result += String.fromCharCode(bytes[index] ?? 0);
  }
  return result;
}

/** Checks the ISO BMFF `ftyp` box for HEIC/HEIF major or compatible brands. */
export function isHeicSignature(bytes: Uint8Array) {
  if (bytes.length < 12) return false;
  if (ascii(bytes, 4, 8) !== "ftyp") return false;
  if (HEIC_BRANDS.has(ascii(bytes, 8, 12))) return true;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const boxSize = Math.min(bytes.length, view.getUint32(0, false));
  for (let offset = 16; offset + 4 <= boxSize; offset += 4) {
    if (HEIC_BRANDS.has(ascii(bytes, offset, offset + 4))) return true;
  }
  return false;
}

async function isHeicFile(file: File) {
  if (HEIC_MIME_TYPES.has(file.type.toLowerCase())) return true;
  if (/\.(?:heic|heif)$/i.test(file.name)) return true;
  const header = new Uint8Array(await file.slice(0, 64).arrayBuffer());
  return isHeicSignature(header);
}

type DecodedImage = {
  source: CanvasImageSource;
  width: number;
  height: number;
  close: () => void;
};

function decodeViaImageElement(file: Blob): Promise<DecodedImage> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.addEventListener("load", () => {
      resolve({
        source: image,
        width: image.naturalWidth,
        height: image.naturalHeight,
        close: () => URL.revokeObjectURL(url),
      });
    });
    image.addEventListener("error", () => {
      URL.revokeObjectURL(url);
      reject(new PhotoDecodeError("decode"));
    });
    image.src = url;
  });
}

async function decodeHeic(file: File): Promise<DecodedImage> {
  const { heicTo } = await import("heic-to/csp");
  const bitmap = await heicTo({ blob: file, type: "bitmap" });
  return {
    source: bitmap,
    width: bitmap.width,
    height: bitmap.height,
    close: () => bitmap.close(),
  };
}

async function decodePhoto(file: File): Promise<DecodedImage> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        close: () => bitmap.close(),
      };
    } catch {
      // Fall through to HEIC software decoding or HTMLImageElement fallback.
    }
  }

  try {
    if (await isHeicFile(file)) return await decodeHeic(file);
  } catch {
    throw new PhotoDecodeError("decode");
  }

  try {
    return await decodeViaImageElement(file);
  } catch {
    throw new PhotoDecodeError("decode");
  }
}

type Surface = {
  context: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;
  toBlob: (type: MediaContentType, quality: number) => Promise<Blob>;
};

function createSurface(width: number, height: number): Surface {
  if (typeof OffscreenCanvas !== "undefined") {
    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext("2d");
    if (!context) throw new PhotoDecodeError("canvas");
    return {
      context,
      toBlob: (type, quality) => canvas.convertToBlob({ type, quality }),
    };
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new PhotoDecodeError("canvas");
  return {
    context,
    toBlob: (type, quality) =>
      new Promise((resolve, reject) => {
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new PhotoDecodeError("encode"))),
          type,
          quality,
        );
      }),
  };
}

async function encodeSurface(
  source: CanvasImageSource,
  width: number,
  height: number,
  preferredFormat: MediaContentType = "image/webp",
): Promise<{ blob: Blob; contentType: MediaContentType }> {
  const surface = createSurface(width, height);

  if (preferredFormat === "image/webp") {
    surface.context.drawImage(source, 0, 0, width, height);
    const webp = await surface.toBlob("image/webp", WEBP_QUALITY);
    if (webp.type === "image/webp") {
      return { blob: webp, contentType: "image/webp" };
    }
  }

  // Draw on a white background so transparent inputs encode cleanly as JPEG
  // (used when JPEG is preferred or when WebKit/Safari cannot encode WebP from a canvas).
  surface.context.fillStyle = "#ffffff";
  surface.context.fillRect(0, 0, width, height);
  surface.context.drawImage(source, 0, 0, width, height);

  const jpeg = await surface.toBlob("image/jpeg", JPEG_QUALITY);
  if (jpeg.type === "image/jpeg") {
    return { blob: jpeg, contentType: "image/jpeg" };
  }

  throw new PhotoDecodeError("encode");
}

function toHex(value: number) {
  return Math.round(value).toString(16).padStart(2, "0");
}

function sampleDominantColor(source: CanvasImageSource) {
  try {
    const sample = createSurface(1, 1);
    sample.context.drawImage(source, 0, 0, 1, 1);
    const [red = 0, green = 0, blue = 0] = sample.context.getImageData(0, 0, 1, 1).data;
    return `#${toHex(red)}${toHex(green)}${toHex(blue)}`;
  } catch {
    return "#000000";
  }
}

/**
 * Decodes (including HEIC via an on-demand worker fallback), orients, downsizes and re-encodes
 * a photo to WebP (with JPEG fallback on Safari) or directly to JPEG when requested.
 * Re-encoding through a canvas drops every metadata block, including EXIF and GPS coordinates.
 */
export async function preparePhoto(
  file: File,
  longEdge = FULL_LONG_EDGE,
  preferredFormat: MediaContentType = "image/webp",
): Promise<PreparedPhoto> {
  const decoded = await decodePhoto(file);
  try {
    const size = fitWithin(decoded.width, decoded.height, longEdge);
    const { blob, contentType } = await encodeSurface(
      decoded.source,
      size.width,
      size.height,
      preferredFormat,
    );
    const dominantColor = sampleDominantColor(decoded.source);

    return {
      blob,
      contentType,
      width: size.width,
      height: size.height,
      dominantColor,
    };
  } finally {
    decoded.close();
  }
}
