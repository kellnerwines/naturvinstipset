// Redaktionella texter (lib/sync/releaseTexts.ts) för Systembolaget-viner som redan skapats med
// synkens autorad, t.ex. "Ett rött vin från Österrike." Texten visas när vinet läses, så att
// inget behöver skrivas i Blob. Har admin ändrat texten (låst fält eller annan beskrivning) rörs den inte.

import type { Wine } from "./blob";
import { RELEASE_TEXTS } from "./sync/releaseTexts";

const AUTO_DESCRIPTION = /^Ett [^.]+ från [^.]+\.$/;

export function withReleaseText(w: Wine): Wine {
  const text = w.slug.startsWith("sb-") ? RELEASE_TEXTS[w.slug.slice(3)] : undefined;
  if (!text) return w;
  const locked = w.lockedFields ?? [];
  const description = !locked.includes("description") && (!w.description || AUTO_DESCRIPTION.test(w.description)) ? text.description : w.description;
  const longDescription = !locked.includes("longDescription") && !w.longDescription ? text.longDescription : w.longDescription;
  return description === w.description && longDescription === w.longDescription ? w : { ...w, description, longDescription };
}
