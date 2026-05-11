import { customAlphabet } from "nanoid";

const NUM = customAlphabet("0123456789", 4);

export function brandSlug(brandName: string): string {
  const base = (brandName || "audit")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `${base || "audit"}-${NUM()}`;
}
