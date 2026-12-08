import { createClient } from "@supabase/supabase-js";
import { supabase } from "./supabase";

export type PortfolioCategory = "Bridal" | "Pre-Bridal";
export type PortfolioPhoto = { path: string; url: string; category: PortfolioCategory | "Other"; createdAt: string };

const BUCKET = "portfolio-photos";
const ORDER_TABLE = "portfolio_photo_order";
const folders: Record<PortfolioCategory, string> = { Bridal: "bridal", "Pre-Bridal": "pre-bridal" };
const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_BYTES = 10 * 1024 * 1024;
const PATH_PATTERN = /^(bridal|pre-bridal)\/[a-f0-9-]+\.(jpg|png|webp)$/;

function configuredClient() {
  if (!supabase) throw new Error("Portfolio storage is not configured.");
  return supabase;
}

// Bind a mutation to the initiating account, even if another tab changes the
// shared Supabase session while the request is pending. RLS independently checks
// the owner allowlist on every request.
async function ownerClient(expectedUserId: string) {
  const client = configuredClient();
  const { data, error } = await client.auth.getSession();
  const session = data.session;
  if (error || !session || session.user.id !== expectedUserId) throw new Error("Your session changed. Please sign in again and retry.");
  const verified = await client.auth.getUser(session.access_token);
  if (verified.error || verified.data.user?.id !== expectedUserId) throw new Error("Your session could not be verified. Please sign in again.");
  const current = await client.auth.getSession();
  if (current.error || current.data.session?.user.id !== expectedUserId || current.data.session.access_token !== session.access_token) {
    throw new Error("Your session changed. Please try again.");
  }
  const url = import.meta.env.VITE_SUPABASE_URL as string;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;
  return createClient(url.trim(), key.trim(), { accessToken: async () => session.access_token });
}

function publicPhoto(path: string, category: PortfolioCategory, createdAt: string): PortfolioPhoto {
  const uncategorized = new Set(["bridal/00000000-0000-4000-8000-000000000022.jpg", "bridal/00000000-0000-4000-8000-000000000023.jpg"]);
  return { path, category: uncategorized.has(path) ? "Other" : category, createdAt, url: configuredClient().storage.from(BUCKET).getPublicUrl(path).data.publicUrl };
}

/** Public image list for the portfolio gallery. */
export async function listPortfolioPhotos(): Promise<PortfolioPhoto[]> {
  const client = configuredClient();
  const groups = await Promise.all((Object.entries(folders) as [PortfolioCategory, string][]).map(async ([category, folder]) => {
    const photos: PortfolioPhoto[] = [];
    const limit = 100;
    for (let offset = 0; ; offset += limit) {
      const { data, error } = await client.storage.from(BUCKET).list(folder, {
        limit, offset, sortBy: { column: "name", order: "asc" },
      });
      if (error) throw new Error(`Could not load portfolio photos: ${error.message}`);
      for (const file of data) {
        const path = `${folder}/${file.name}`;
        if (file.id && PATH_PATTERN.test(path)) photos.push(publicPhoto(path, category, file.created_at ?? ""));
      }
      if (data.length < limit) break;
    }
    return photos;
  }));
  const photos = groups.flat().sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.path.localeCompare(b.path));

  // The gallery remains usable before the optional ordering migration has been
  // applied, and if the order cannot be read. Storage is the source of truth
  // for which photos exist; an order row never creates or removes a photo.
  try {
    const { data, error } = await client.from(ORDER_TABLE).select("photo_paths").eq("id", 1).maybeSingle();
    if (error || !Array.isArray(data?.photo_paths)) return photos;
    const positions = new Map<string, number>();
    data.photo_paths.forEach((path: unknown, index: number) => {
      if (typeof path === "string" && !positions.has(path)) positions.set(path, index);
    });
    // New uploads not yet in the saved order appear first in the existing
    // newest-first order. A later save includes them in the chosen position.
    return photos.sort((a, b) => {
      const aPosition = positions.get(a.path);
      const bPosition = positions.get(b.path);
      if (aPosition === undefined && bPosition === undefined) return 0;
      if (aPosition === undefined) return -1;
      if (bPosition === undefined) return 1;
      return aPosition - bPosition;
    });
  } catch {
    return photos;
  }
}

/** Save the gallery's global order; category views retain this relative order. */
export async function savePortfolioPhotoOrder(photos: PortfolioPhoto[], expectedUserId: string): Promise<void> {
  const paths = photos.map((photo) => photo.path);
  if (paths.some((path) => !PATH_PATTERN.test(path)) || new Set(paths).size !== paths.length) {
    throw new Error("The photo order is invalid. Refresh and try again.");
  }
  const client = await ownerClient(expectedUserId);
  const { error } = await client.from(ORDER_TABLE).upsert({ id: 1, photo_paths: paths }, { onConflict: "id" });
  if (error) {
    if (error.code === "42P01" || error.code === "PGRST205") {
      throw new Error("Photo ordering needs setup in Supabase. Run the portfolio-photo-order.sql file, then try again.");
    }
    throw new Error(`Could not save photo order: ${error.message}`);
  }
}

/** One upload creates exactly one public object; no separate metadata write is needed. */
export async function uploadPortfolioPhoto(file: File, category: PortfolioCategory, expectedUserId: string): Promise<PortfolioPhoto> {
  if (!Object.hasOwn(folders, category)) throw new Error("Choose a valid portfolio category.");
  const extension = extensions[file.type];
  if (!extension) throw new Error("Choose a JPEG, PNG, or WebP image.");
  if (!file.size || file.size > MAX_BYTES) throw new Error("Choose an image that is no larger than 10 MB.");
  if (!globalThis.crypto?.randomUUID) throw new Error("A secure connection is required to upload images.");
  const client = await ownerClient(expectedUserId);
  const path = `${folders[category]}/${globalThis.crypto.randomUUID()}.${extension}`;
  const { error } = await client.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(`Could not upload photo: ${error.message}`);
  return publicPhoto(path, category, new Date().toISOString());
}

export async function deletePortfolioPhoto(path: string, expectedUserId: string): Promise<void> {
  if (!PATH_PATTERN.test(path)) throw new Error("Invalid portfolio photo.");
  const client = await ownerClient(expectedUserId);
  const { data, error } = await client.storage.from(BUCKET).remove([path]);
  if (error || !data?.length) throw new Error(`Could not delete photo: ${error?.message || "Photo not found or access denied."}`);
}


export const siteImageSlots = [
  "home-hero", "about", "classes", "service-bridal", "service-engagement", "service-party",
  "showcase-1", "showcase-2", "showcase-3", "showcase-4",
] as const;
export type SiteImageSlot = typeof siteImageSlots[number];
export type SiteImage = { slot: SiteImageSlot; path: string; url: string; createdAt: string };
const SITE_FILENAME = /^[a-f0-9-]{36}\.(jpg|png|webp)$/;

function validateSlot(slot: SiteImageSlot): void {
  if (!siteImageSlots.includes(slot)) throw new Error("Choose a valid site image.");
}

async function listSlotImages(slot: SiteImageSlot): Promise<SiteImage[]> {
  validateSlot(slot);
  const client = configuredClient();
  const images: SiteImage[] = [];
  const folder = `site/${slot}`;
  const limit = 100;
  for (let offset = 0; ; offset += limit) {
    const { data, error } = await client.storage.from(BUCKET).list(folder, {
      limit, offset, sortBy: { column: "name", order: "asc" },
    });
    if (error) throw new Error(`Could not load site images: ${error.message}`);
    for (const file of data) {
      if (!file.id || !SITE_FILENAME.test(file.name)) continue;
      const path = `${folder}/${file.name}`;
      images.push({ slot, path, createdAt: file.created_at ?? "", url: client.storage.from(BUCKET).getPublicUrl(path).data.publicUrl });
    }
    if (data.length < limit) break;
  }
  return images.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.path.localeCompare(a.path));
}

/** Each slot displays its most recently created image, if one exists. */
export async function listSiteImages(): Promise<SiteImage[]> {
  const results = await Promise.all(siteImageSlots.map(listSlotImages));
  return results.flatMap((images) => images.length ? [images[0]] : []);
}

/** Upload first; a cleanup failure leaves the new image available and reports it. */
export async function replaceSiteImage(file: File, slot: SiteImageSlot, expectedUserId: string): Promise<{ image: SiteImage; warning?: string }> {
  validateSlot(slot);
  const extension = extensions[file.type];
  if (!extension) throw new Error("Choose a JPEG, PNG, or WebP image.");
  if (!file.size || file.size > MAX_BYTES) throw new Error("Choose an image that is no larger than 10 MB.");
  if (!globalThis.crypto?.randomUUID) throw new Error("A secure connection is required to upload images.");
  const client = await ownerClient(expectedUserId);
  const previous = await listSlotImages(slot);
  const path = `site/${slot}/${globalThis.crypto.randomUUID()}.${extension}`;
  const { error } = await client.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(`Could not upload image: ${error.message}`);
  const image: SiteImage = { slot, path, createdAt: new Date().toISOString(), url: client.storage.from(BUCKET).getPublicUrl(path).data.publicUrl };
  if (previous.length) {
    try {
      const { data, error: cleanupError } = await client.storage.from(BUCKET).remove(previous.map((entry) => entry.path));
      if (cleanupError || data.length !== previous.length) throw cleanupError ?? new Error("Cleanup incomplete");
    } catch {
      return { image, warning: "Image updated, but some older files could not be removed. Try again later." };
    }
  }
  return { image };
}

/** Remove all known versions so an older image cannot reappear as a fallback. */
export async function deleteSiteImage(slot: SiteImageSlot, expectedUserId: string): Promise<void> {
  validateSlot(slot);
  const client = await ownerClient(expectedUserId);
  const previous = await listSlotImages(slot);
  if (!previous.length) return;
  const { data, error } = await client.storage.from(BUCKET).remove(previous.map((entry) => entry.path));
  if (error || data.length !== previous.length) throw new Error(`Could not remove all site images: ${error?.message || "Please refresh and retry."}`);
}
