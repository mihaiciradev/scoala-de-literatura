import Image from "next/image";
import { cn } from "./ui";

/**
 * Imagine optimizată (formate moderne, mărimi potrivite ecranului).
 * Când știm dimensiunile, pagina rezervă spațiul exact; altfel folosim un cadru 3:2.
 */
export function ContentImage({
  src,
  alt,
  width,
  height,
  sizes,
  preload = false,
  className,
}: {
  src: string;
  alt: string;
  width: number | null;
  height: number | null;
  sizes: string;
  preload?: boolean;
  className?: string;
}) {
  if (width && height) {
    return (
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        preload={preload}
        className={cn("h-auto w-full rounded-xl", className)}
      />
    );
  }
  return (
    <div className={cn("relative aspect-[3/2] w-full overflow-hidden rounded-xl bg-paper-dark", className)}>
      <Image src={src} alt={alt} fill sizes={sizes} preload={preload} className="object-cover" />
    </div>
  );
}
