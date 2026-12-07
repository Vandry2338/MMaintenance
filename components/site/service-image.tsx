import Image from "next/image";
import type { ServiceCard } from "@/lib/shopify/map";
import { MediaImage } from "./media";

/** Shopify product photo first, then the ASSETS.md photo for the trade, then a placeholder. */
export function ServiceImage({ service, sizes }: { service: ServiceCard; sizes: string }) {
  if (service.image?.remote) {
    return (
      <Image
        src={service.image.src}
        alt={service.image.alt}
        fill
        sizes={sizes}
        className="object-cover"
      />
    );
  }
  return (
    <MediaImage
      file={service.image?.src ?? "home-exterior.png"}
      alt={service.image?.alt ?? service.title}
      sizes={sizes}
    />
  );
}
