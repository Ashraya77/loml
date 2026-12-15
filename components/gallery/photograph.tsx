import Image, { type ImageProps } from "next/image";
import type { CSSProperties } from "react";
import { photographs } from "@/lib/content/photographs";
import styles from "./photograph.module.css";

const byPath = new Map(photographs.map(photo => [photo.src, photo]));

export default function PhotographImage({ src, alt, className, style, ...props }: ImageProps) {
  const photo = typeof src === "string" && byPath.get(src);
  if (!photo) return <Image alt={alt} src={src} className={className} style={style} {...props} />;
  return <Image alt={alt} src={src} className={`${styles.frame} ${className ?? ""}`}
    style={{ "--focus": photo.focal, "--compact-focus": photo.mobileFocal, ...style } as CSSProperties}
    {...props} />;
}
