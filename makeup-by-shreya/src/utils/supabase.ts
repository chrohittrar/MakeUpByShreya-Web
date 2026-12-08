import { createClient } from "@supabase/supabase-js";

// These are public project settings, not a service-role or secret key. Database
// row-level security and the owner allowlist enforce access to appointments.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

function hasValidUrl(value: string | undefined): boolean {
  try {
    const parsed = new URL(value?.trim() ?? "");
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export const isSupabaseConfigured = Boolean(hasValidUrl(url) && publishableKey?.trim());
export const supabase = isSupabaseConfigured
  ? createClient(url!.trim(), publishableKey!.trim())
  : null;
