import { useEffect, useState, type SyntheticEvent } from "react";
import { listSiteImages, type SiteImageSlot } from "./portfolio-photos";
import { isSupabaseConfigured } from "./supabase";
import { siteImageFallbacks } from "./site-image-fallbacks";

let pendingImages: ReturnType<typeof listSiteImages> | null = null;

function loadSiteImages() {
  if (!pendingImages) {
    pendingImages = listSiteImages().finally(() => { pendingImages = null; });
  }
  return pendingImages;
}

/** Use decorative placeholders until uploaded photos can be loaded. */
export function useSiteImages(): Record<SiteImageSlot, string> {
  const [images, setImages] = useState(siteImageFallbacks);
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;
    loadSiteImages().then((photos) => {
      if (cancelled) return;
      const next = { ...siteImageFallbacks };
      for (const photo of photos) next[photo.slot] = photo.url;
      setImages(next);
    }).catch(() => {
      // Keep the neutral placeholders if photos cannot be loaded.
    });
    return () => { cancelled = true; };
  }, []);
  return images;
}

/** Treat placeholders as decorative, and avoid broken images on load errors. */
export function siteImageAlt(src: string, slot: SiteImageSlot, description: string) {
  return src === siteImageFallbacks[slot] ? "" : description;
}

/** A removed or unavailable uploaded image should not leave a broken page. */
export function fallbackOnImageError(event: SyntheticEvent<HTMLImageElement>, slot: SiteImageSlot) {
  if (event.currentTarget.src !== new URL(siteImageFallbacks[slot], window.location.href).href) {
    event.currentTarget.alt = "";
    event.currentTarget.src = siteImageFallbacks[slot];
  }
}
