import Image, { type ImageProps } from "next/image";

// Uploaded data URLs and legacy external URLs cannot use the local image optimizer.
export function SiteImage({ src, priority = false, loading, ...props }: Omit<ImageProps, "src"> & { src: string }) {
  const local = src.startsWith("/") && !src.startsWith("//");
  return <Image {...props} src={src} unoptimized={!local} priority={priority} loading={priority ? undefined : loading || "lazy"} decoding="async" />;
}
