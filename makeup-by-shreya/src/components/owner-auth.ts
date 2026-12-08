import { createContext, useContext } from "react";
import type { User } from "@supabase/supabase-js";

export type OwnerAuth = { user: User; signOut: () => Promise<void> };
export const OwnerAuthContext = createContext<OwnerAuth | null>(null);

export function useOwnerAuth(): OwnerAuth {
  const auth = useContext(OwnerAuthContext);
  if (!auth) throw new Error("useOwnerAuth must be used within OwnerGate");
  return auth;
}
