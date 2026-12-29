import NextImage, { type ImageProps } from "next/image";
import { Image as SanityImage } from "next-sanity/image";

// A photo is either a built-in file in /public (a path string) or one the client uploaded
// in the admin (a Sanity image). Uploaded photos keep the crop and focus point set in the
// admin, so banners stay framed on the subject at every screen size.
export type SanityImageValue = {
  asset: { _id: string; url: string; metadata?: { lqip?: string; dimensions?: { width: number; height: number } } };
  crop?: { top: number; bottom: number; left: number; right: number };
  hotspot?: { x: number; y: number; height: number; width: number };
};

export type ImageSource = string | SanityImageValue;

// Stable key for lists of photos.
export const imageKey = (src: ImageSource) => (typeof src === "string" ? src : src.asset._id);

export function Picture({ src, ...props }: Omit<ImageProps, "src" | "loader"> & { src: ImageSource }) {
  if (typeof src === "string") return <NextImage src={src} {...props} />;
  return <SanityImage src={src} {...props} />;
}
