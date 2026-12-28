import Box from "@mui/material/Box";
import { useState } from "react";
import { LogOut, UserRound } from "lucide-react";
import { useOwnerAuth } from "./owner-auth";
import "./account-control.css";

/** Account controls shared by all the owner's private tools. */
export default function AccountControl({ disabled = false, onPendingChange }: { disabled?: boolean; onPendingChange?: (pending: boolean) => void }) {
  const { user, signOut } = useOwnerAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  const handleSignOut = async () => {
    setSigningOut(true);
    onPendingChange?.(true);
    setError("");
    try {
      await signOut();
    } catch {
      setError("Could not sign out. Please try again.");
    } finally {
      setSigningOut(false);
      onPendingChange?.(false);
    }
  };

  return <Box className="owner-account-wrap">
    <Box className="owner-account">
      <UserRound size={15} aria-hidden="true" />
      <span className="owner-account-email" title={user.email ?? "Owner account"}>{user.email ?? "Owner account"}</span>
      <button className="owner-account-button" type="button" onClick={() => void handleSignOut()} disabled={disabled || signingOut}>
        <LogOut size={14} aria-hidden="true" /> {signingOut ? "Signing out…" : "Sign out"}
      </button>
    </Box>
    {error && <p className="owner-account-error" role="alert">{error}</p>}
  </Box>;
}
