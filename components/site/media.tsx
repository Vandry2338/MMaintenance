import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * The file actually present in public/media for a name from ASSETS.md, or null.
 * A ".png" name also matches a web-sized ".jpg" or ".webp" copy with the same name,
 * so photos can be committed compressed without renaming them everywhere.
 */
export function resolveMedia(file: string): string | null {
  const candidates = /\.png$/i.test(file)
    ? [file, file.replace(/\.png$/i, ".jpg"), file.replace(/\.png$/i, ".webp")]
    : [file];
  return candidates.find((c) => existsSync(join(process.cwd(), "public", "media", c))) ?? null;
}

/** True when the owner has added the file to public/media (TASKS.md H4c). Checked at build time. */
export function hasMedia(file: string): boolean {
  return resolveMedia(file) !== null;
}

/**
 * A photograph from ASSETS.md. Until the file is in public/media, a dark placeholder with the
 * same alt text is shown, so the layout and accessibility are final before the photos arrive.
 */
export function MediaImage({
  file,
  alt,
  sizes,
  priority = false,
  className,
  objectPosition,
  fallback,
}: {
  file: string;
  /** Shown while `file` is not in public/media yet, so a planned photo can be wired in early. */
  fallback?: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  /** Keeps the subject in frame when a wide photo is cropped for a phone, e.g. "60% 50%". */
  objectPosition?: string;
}) {
  const resolved = resolveMedia(file) ?? (fallback ? resolveMedia(fallback) : null);
  if (resolved) {
    return (
      <Image
        src={`/media/${resolved}`}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("object-cover", className)}
        style={objectPosition ? { objectPosition } : undefined}
      />
    );
  }
  return (
    <div
      role="img"
      aria-label={alt}
      className={cn("media-placeholder absolute inset-0", className)}
    >
      <span className="t-label absolute left-4 right-4 top-4 text-right opacity-50">
        Photo to come: {file}
      </span>
    </div>
  );
}
