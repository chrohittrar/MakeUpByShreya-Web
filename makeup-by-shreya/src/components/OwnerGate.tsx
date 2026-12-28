import Box from "@mui/material/Box";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";
import { supabase } from "../utils/supabase";
import { OwnerAuthContext } from "./owner-auth";
import "./owner-gate.css";

type AuthState =
  | { status: "checking" }
  | { status: "signed-out" }
  | { status: "allowed"; user: User }
  | { status: "denied"; user: User }
  | { status: "error"; message: string };

const errorMessage = (error: unknown) => error instanceof Error ? error.message : "Please try again.";

export default function OwnerGate({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({ status: "checking" });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const request = useRef(0);
  const verifiedUser = useRef<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    let active = true;
    let authChanged = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const applySession = (session: Session | null) => {
      const version = ++request.current;
      if (timer) clearTimeout(timer);
      setFormError("");
      if (!session) {
        verifiedUser.current = null;
        setAuth({ status: "signed-out" });
        return;
      }
      if (verifiedUser.current !== session.user.id) {
        verifiedUser.current = null;
        setAuth({ status: "checking" });
      }
      // Do not await another Supabase call inside onAuthStateChange: auth may
      // still hold its internal lock while dispatching that callback.
      timer = setTimeout(() => {
        Promise.resolve(client.rpc("is_appointment_owner")).then(({ data, error }) => {
          if (!active || request.current !== version) return;
          if (error) { verifiedUser.current = null; setAuth({ status: "error", message: error.message }); }
          else if (data === true) { verifiedUser.current = session.user.id; setAuth({ status: "allowed", user: session.user }); }
          else { verifiedUser.current = null; setAuth({ status: "denied", user: session.user }); }
        }).catch((error: unknown) => {
          if (active && request.current === version) { verifiedUser.current = null; setAuth({ status: "error", message: errorMessage(error) }); }
        });
      }, 0);
    };
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      authChanged = true;
      if (active) applySession(session);
    });
    client.auth.getSession().then(({ data, error }) => {
      if (!active || authChanged) return;
      if (error) setAuth({ status: "error", message: error.message });
      else applySession(data.session);
    }).catch((error: unknown) => {
      if (active && !authChanged) setAuth({ status: "error", message: errorMessage(error) });
    });
    return () => { active = false; request.current += 1; if (timer) clearTimeout(timer); subscription.unsubscribe(); };
  }, [attempt]);

  const signOut = useCallback(async () => {
    if (!supabase) throw new Error("Account service is not configured.");
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }, []);
  const owner = auth.status === "allowed" ? auth.user : null;
  const context = useMemo(() => owner ? { user: owner, signOut } : null, [owner, signOut]);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setFormError("");
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      setPassword("");
    } catch (error) { setFormError(errorMessage(error)); }
    finally { setBusy(false); }
  };

  const switchAccount = async () => {
    setBusy(true); setFormError("");
    try { await signOut(); } catch (error) { setFormError(errorMessage(error)); }
    finally { setBusy(false); }
  };

  if (context) return <OwnerAuthContext.Provider value={context}>{children}</OwnerAuthContext.Provider>;

  return <Box className="owner-gate">
    <Box component="header" className="owner-gate-header"><Link to="/" aria-label="Makeup by Shreya home"><img src={logo} alt="Makeup by Shreya" /></Link><Link to="/" className="owner-gate-back"><ArrowLeft size={15} /> Back to website</Link></Box>
    <Box component="main" className="owner-gate-main"><Box component="section" className="owner-gate-card" aria-labelledby="owner-gate-title">
      <span className="owner-gate-icon"><LockKeyhole size={22} strokeWidth={1.5} /></span>
      <p className="owner-gate-eyebrow">MAKEUP BY SHREYA</p>
      <h1 id="owner-gate-title">Your workspace</h1>
      {!supabase ? <p className="owner-gate-message" role="alert">The account service is not configured. Please add the Supabase project settings to access your tools.</p> : auth.status === "checking" ? <p className="owner-gate-message" role="status">Checking your account…</p> : auth.status === "signed-out" ? <>
        <p className="owner-gate-message">Sign in to access your business tools.</p>
        <form className="owner-gate-form" onSubmit={signIn}>
          <label htmlFor="owner-email">Email address</label>
          <input id="owner-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <label htmlFor="owner-password">Password</label>
          <input id="owner-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          {formError && <p className="owner-gate-error" role="alert">{formError}</p>}
          <button type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
      </> : auth.status === "denied" ? <>
        <p className="owner-gate-message" role="alert">{auth.user.email || "This account"} does not have access to this workspace.</p>
        {formError && <p className="owner-gate-error" role="alert">{formError}</p>}
        <button className="owner-gate-action" type="button" onClick={switchAccount} disabled={busy}>{busy ? "Signing out…" : "Sign in with another account"}</button>
      </> : auth.status === "error" ? <>
        <p className="owner-gate-message" role="alert">We could not check access to your workspace. {auth.message}</p>
        {formError && <p className="owner-gate-error" role="alert">{formError}</p>}
        <button className="owner-gate-action" type="button" onClick={() => setAttempt((value) => value + 1)}>Try again</button>
        <button className="owner-gate-secondary" type="button" onClick={switchAccount} disabled={busy}>Sign in with another account</button>
      </> : null}
    </Box></Box>
  </Box>;
}
