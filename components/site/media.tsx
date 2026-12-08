import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import { cn } from "@/lib/utils";

/** True when the owner has added the file to public/media (TASKS.md H4c). Checked at build time. */
export function hasMedia(file: string): boolean {
  return existsSync(join(process.cwd(), "public", "media", file));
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
}: {
  file: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  /** Keeps the subject in frame when a wide photo is cropped for a phone, e.g. "60% 50%". */
  objectPosition?: string;
}) {
  if (hasMedia(file)) {
    return (
      <Image
        src={`/media/${file}`}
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
