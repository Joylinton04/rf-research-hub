import type { Media } from '@/payload-types';

/** An `upload` field as Payload returns it: a bare id at depth 0, a doc deeper. */
type UploadField = number | Media | null | undefined;

/** The derivatives declared on the Media collection. */
type SizeName = 'thumbnail' | 'card' | 'feature';

/**
 * Resolves the `src` for an image stored in the media bucket.
 *
 * `size` picks one of the generated derivatives, falling back to the original —
 * sharp skips any size wider than the source, so a small upload has no `card`.
 *
 * Returns null rather than an empty string when there is nothing to render.
 * The upload fields are `required`, so a populated row always has one; the null
 * cases are a query run at depth 0 (where `upload` is a bare id carrying no
 * URL) and the optional URL on Payload's generated Media type. Callers render a
 * placeholder instead of handing next/image an unusable src.
 */
export const imageSrc = (upload: UploadField, size?: SizeName): string | null => {
  if (upload && typeof upload === 'object') {
    const sized = size ? upload.sizes?.[size]?.url : null;
    return sized ?? upload.url ?? null;
  }

  return null;
};

/** An image's URL together with its real pixel dimensions. */
export interface SizedImage {
  src: string;
  width: number;
  height: number;
  /** Focal point set in the admin panel, as percentages (50/50 is centre). */
  focalX?: number | null;
  focalY?: number | null;
}

/**
 * Like `imageSrc`, but also returns the chosen file's width and height, so the
 * caller can render it at its own aspect ratio instead of cropping it into a
 * fixed frame. Falls back to the original when the derivative is missing, and
 * returns null when there is no URL or no dimensions to go with it.
 */
export const imageData = (upload: UploadField, size?: SizeName): SizedImage | null => {
  if (!upload || typeof upload !== 'object') return null;

  const sized = size ? upload.sizes?.[size] : null;
  if (sized?.url && sized.width && sized.height) {
    return { src: sized.url, width: sized.width, height: sized.height, focalX: upload.focalX, focalY: upload.focalY };
  }
  if (upload.url && upload.width && upload.height) {
    return { src: upload.url, width: upload.width, height: upload.height, focalX: upload.focalX, focalY: upload.focalY };
  }
  return null;
};

/**
 * Prefers the alt text stored on the upload, since an editor wrote it for that
 * specific image, and falls back to whatever the page knows the subject is.
 */
export const imageAlt = (upload: UploadField, fallback: string): string => {
  if (upload && typeof upload === 'object' && upload.alt) return upload.alt;
  return fallback;
};
