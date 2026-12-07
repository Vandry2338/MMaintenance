import { site } from "@/content/site";

/** WhatsApp link from the content file, or null until the owner adds the number. */
export function whatsappHref(): string | null {
  const n = site.contact.whatsappNumber;
  return n ? `https://wa.me/${n.replace(/\D/g, "")}` : null;
}
