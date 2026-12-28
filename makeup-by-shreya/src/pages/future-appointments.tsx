import Box from "@mui/material/Box";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CalendarDays, CalendarPlus, Clock3, MapPin, Pencil, Plus, Trash2, X } from "lucide-react";
import AccountControl from "../components/AccountControl";
import {
  createAppointment,
  deleteAppointment,
  listAppointments,
  getLocalAppointments,
  importLocalAppointments,
  updateAppointment,
  type Appointment,
} from "../utils/appointments";
import { isSupabaseConfigured, supabase } from "../utils/supabase";
import { downloadAppointmentCalendar } from "../utils/appointment-calendar";
import "./future-appointments.css";

type AppointmentForm = { title: string; starts_at: string };
const emptyForm: AppointmentForm = { title: "", starts_at: "" };

// datetime-local inputs use the device's local time; saved dates use UTC instants.
const toLocalInput = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
const displayDate = (value: string) => new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "long", year: "numeric" }).format(new Date(value));
const displayTime = (value: string) => new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" }).format(new Date(value));
const messageFor = (error: unknown) => error instanceof Error ? error.message : "Something went wrong. Please try again.";

// The shortcut receives a JSON dictionary via Shortcut Input. It is responsible
// for creating the event and setting its alert on the user's iPhone.
const openCalendarShortcut = (appointment: Appointment) => {
  const params = new URLSearchParams({
    name: "Makeup Appointment",
    input: "text",
    text: JSON.stringify({ title: appointment.title, start: appointment.starts_at, end: appointment.ends_at }),
  });
  window.location.href = `shortcuts://run-shortcut?${params.toString().replace(/\+/g, "%20")}`;
};

const FutureAppointments = () => {
  const currentUser = useRef<string | null>(null);
  const authVersion = useRef(0);
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [localCount, setLocalCount] = useState(0);
  const [localError, setLocalError] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [form, setForm] = useState<AppointmentForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const previous = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const meta = previous || document.createElement("meta");
    const oldContent = meta.content;
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    if (!previous) document.head.appendChild(meta);
    return () => { if (previous) meta.content = oldContent; else meta.remove(); };
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }
    let active = true;
    let authChanged = false;
    const applyUser = (next: string | null) => {
      if (currentUser.current !== next) {
        currentUser.current = next;
        authVersion.current += 1;
        setAppointments([]);
        setEditingId(null);
        setForm(emptyForm);
        setBusy(false);
        setLoading(Boolean(next));
        setLoadFailed(false);
        setError("");
        setNotice("");
        setPassword("");
      }
      setUserId(next);
      setAuthReady(true);
    };
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authChanged = true;
      if (!active) return;
      applyUser(session?.user.id ?? null);
    });
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active || authChanged) return;
      if (sessionError) setError(messageFor(sessionError));
      applyUser(data.session?.user.id ?? null);
    }).catch((err: unknown) => {
      if (!active || authChanged) return;
      setError(messageFor(err));
      setAuthReady(true);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    let active = true;
    setAppointments([]);
    setEditingId(null);
    setForm(emptyForm);
    if (!userId) { setLoading(false); return () => { active = false; }; }
    setLoading(true);
    setLoadFailed(false);
    setError("");
    const version = authVersion.current;
    const isCurrent = () => active && currentUser.current === userId && authVersion.current === version;
    listAppointments(userId).then((items) => { if (isCurrent()) setAppointments(items); }).catch((err) => { if (isCurrent()) { setLoadFailed(true); setError(messageFor(err)); } }).finally(() => { if (isCurrent()) setLoading(false); });
    try {
      setLocalCount(getLocalAppointments().length);
      setLocalError("");
    } catch (err) { setLocalError(messageFor(err)); }
    return () => { active = false; };
  }, [userId, loadAttempt]);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    const version = authVersion.current;
    const isCurrent = () => authVersion.current === version;
    setBusy(true); setError(""); setNotice("");
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (signInError) throw signInError;
      if (isCurrent()) setPassword("");
    } catch (err) { if (isCurrent()) setError(messageFor(err)); }
    finally { if (isCurrent()) setBusy(false); }
  };

  const importLocal = async () => {
    const version = authVersion.current;
    const initiatingUser = currentUser.current;
    const isCurrent = () => currentUser.current === initiatingUser && authVersion.current === version;
    if (!initiatingUser) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const count = await importLocalAppointments(initiatingUser);
      if (!isCurrent()) return;
      const items = await listAppointments(initiatingUser);
      if (!isCurrent()) return;
      setAppointments(items);
      setNotice(`Imported ${count} browser ${count === 1 ? "appointment" : "appointments"}. The original browser data has been kept.`);
    } catch (err) { if (isCurrent()) setError(messageFor(err)); }
    finally { if (isCurrent()) setBusy(false); }
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const version = authVersion.current;
    const initiatingUser = currentUser.current;
    const isCurrent = () => currentUser.current === initiatingUser && authVersion.current === version;
    if (!initiatingUser) return;
    setError(""); setNotice("");
    const start = new Date(form.starts_at);
    if (!form.title.trim() || Number.isNaN(start.getTime())) {
      setError("Please enter a title and booking date and time.");
      return;
    }
    setBusy(true);
    try {
      const existing = appointments.find((item) => item.id === editingId);
      const input = {
        title: form.title.trim(),
        starts_at: start.toISOString(),
        ends_at: new Date(start.getTime() + (existing ? new Date(existing.ends_at).getTime() - new Date(existing.starts_at).getTime() : 60 * 60 * 1000)).toISOString(),
        location: existing?.location || "",
        notes: existing?.notes || "",
      };
      const saved = editingId ? await updateAppointment(editingId, input, initiatingUser) : await createAppointment(input, initiatingUser);
      if (!isCurrent()) return;
      setAppointments((current) => editingId ? current.map((item) => item.id === editingId ? saved : item) : [...current, saved]);
      setForm(emptyForm); setEditingId(null);
      setNotice("Saved to your account. Finish running the Shortcut on your iPhone, then check Calendar. If it did not open, use Open Shortcut on the appointment below.");
      try { openCalendarShortcut(saved); } catch {
        setNotice("Saved to your account, but Shortcuts could not be opened. Use Open Shortcut on the appointment below to try again.");
      }
    } catch (err) { if (isCurrent()) setError(messageFor(err)); }
    finally { if (isCurrent()) setBusy(false); }
  };

  const edit = (item: Appointment) => {
    setForm({ title: item.title, starts_at: toLocalInput(item.starts_at) });
    setEditingId(item.id); setError(""); setNotice("");
    document.getElementById("appointment-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const remove = async (item: Appointment) => {
    const version = authVersion.current;
    const initiatingUser = currentUser.current;
    const isCurrent = () => currentUser.current === initiatingUser && authVersion.current === version;
    if (!initiatingUser) return;
    if (!window.confirm(`Delete “${item.title}”?`)) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await deleteAppointment(item.id, initiatingUser);
      if (!isCurrent()) return;
      setAppointments((current) => current.filter((entry) => entry.id !== item.id));
      if (editingId === item.id) { setEditingId(null); setForm(emptyForm); }
      setNotice("Appointment deleted. If you added it to Calendar, delete it there separately.");
    } catch (err) { if (isCurrent()) setError(messageFor(err)); }
    finally { if (isCurrent()) setBusy(false); }
  };

  const runShortcut = (item: Appointment) => {
    setError("");
    setNotice("Finish running the Shortcut on your iPhone, then check Calendar. Running it again can create a duplicate event.");
    openCalendarShortcut(item);
  };

  const downloadCalendar = (item: Appointment) => {
    setError(""); setNotice("");
    try {
      downloadAppointmentCalendar(item);
      setNotice("Open the downloaded event and confirm it in Calendar.");
    } catch {
      setError("The Calendar file could not be opened. Please try again.");
    }
  };

  const sorted = [...appointments].sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const upcoming = sorted.filter((item) => new Date(item.ends_at).getTime() >= Date.now());
  const past = sorted.filter((item) => new Date(item.ends_at).getTime() < Date.now()).reverse();
  const renderItems = (items: Appointment[]) => items.map((item) => (
    <Box component="article" className="future-card" key={item.id}>
      <Box className="future-card-date"><CalendarDays size={16} /><span>{displayDate(item.starts_at)}</span></Box>
      <h3>{item.title}</h3>
      <p><Clock3 size={15} /> {displayTime(item.starts_at)} – {displayTime(item.ends_at)}{new Date(item.starts_at).toDateString() !== new Date(item.ends_at).toDateString() ? `, ${displayDate(item.ends_at)}` : ""}</p>
      {item.location && <p><MapPin size={15} /> {item.location}</p>}
      {item.notes && <p className="future-card-notes">{item.notes}</p>}
      <Box className="future-card-actions">
        <button type="button" onClick={() => runShortcut(item)}><CalendarPlus size={15} /> Open Shortcut</button>
        <button type="button" onClick={() => downloadCalendar(item)}>Download event</button>
        <button type="button" onClick={() => edit(item)} disabled={busy}><Pencil size={15} /> Edit</button>
        <button type="button" onClick={() => remove(item)} disabled={busy}><Trash2 size={15} /> Delete</button>
      </Box>
    </Box>
  ));

  return (
    <Box className="future-page">
      <Box component="header" className="future-toolbar">
        <Link to="/admin-services"><ArrowLeft size={16} /> Back to tools</Link>
        <span>Personal workspace</span><AccountControl disabled={busy} onPendingChange={setBusy} />
      </Box>
      <Box className="future-wrap">
        <Box className="future-intro"><p className="future-eyebrow">Your appointment diary</p><h1>Everything in its <em>place.</em></h1><p>Keep your upcoming appointments together and add them to your iPhone Calendar.</p></Box>
            {error && <p className="future-message future-error" role="alert">{error}</p>}
            {notice && <p className="future-message future-success" role="status">{notice}</p>}
            {!isSupabaseConfigured ? (
              <Box className="future-storage-note"><strong>Setup required.</strong> Add the Supabase project URL and publishable key to the app configuration, then configure the database and owner account before signing in.</Box>
            ) : !authReady ? (
              <Box className="future-storage-note" role="status">Checking your account…</Box>
            ) : !userId ? (
              <Box component="section" className="future-panel future-form future-auth" aria-label="Sign in">
                <Box className="future-section-head"><Box><p className="future-eyebrow">Private diary</p><h2>Sign in</h2></Box></Box>
                <p>Use the owner account to access your appointments.</p>
                <form onSubmit={signIn}>
                  <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required /></label>
                  <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></label>
                  <button className="future-primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
                </form>
              </Box>
            ) : <>
            <Box className="future-storage-note">Appointments are saved to your account and available on your other signed-in devices. Your iPhone Calendar events remain separate.</Box>
            {localError && <p className="future-message future-error" role="alert">Browser appointments could not be read: {localError}</p>}
            {localCount > 0 && <Box className="future-storage-note future-import"><p>This browser has {localCount} previously saved {localCount === 1 ? "appointment" : "appointments"}. You can copy them to your account. The originals remain accessible in this browser, and importing again restores any that you deleted from your account.</p><button type="button" onClick={importLocal} disabled={busy || loading}>Import browser appointments</button></Box>}
            <Box className="future-layout">
              <Box component="section" className="future-panel future-form" id="appointment-form">
                <Box className="future-section-head"><Box><p className="future-eyebrow">{editingId ? "Make a change" : "A new date"}</p><h2>{editingId ? "Edit appointment" : "Add an appointment"}</h2></Box>{editingId && <button className="future-cancel" type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }}><X size={15} /> Cancel</button>}</Box>
                <form onSubmit={save}>
                  <label>Title<input value={form.title} maxLength={200} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="e.g. Bridal makeup for Ananya" required /></label>
                  <label>Booking date and time<input type="datetime-local" value={form.starts_at} onChange={(event) => setForm({ ...form, starts_at: event.target.value })} required /></label>
                  <button className="future-primary" disabled={busy || loading || loadFailed}><Plus size={16} /> {busy ? "Saving…" : editingId ? "Save changes" : "Save appointment"}</button>
                </form>
              </Box>
              <Box component="section" className="future-list" aria-label="Saved appointments"><Box className="future-section-head"><Box><p className="future-eyebrow">The diary</p><h2>Upcoming appointments</h2></Box><span>{upcoming.length} {upcoming.length === 1 ? "date" : "dates"}</span></Box>
                <Box className="future-calendar-note"><CalendarPlus size={19} /><p>Saving opens your iPhone Shortcut, which adds a one-hour event with an alert one day before. Check Calendar after running it. Each run creates a separate event; editing or deleting here does not change existing Calendar events.</p></Box>
                <details className="future-shortcut-setup">
                  <summary>One-time iPhone Shortcut setup</summary>
                  <ol>
                    <li>On your iPhone, open <strong>Shortcuts</strong> and create a shortcut named exactly <strong>Makeup Appointment</strong>.</li>
                    <li>Add <strong>Get Dictionary from Input</strong> and select <strong>Shortcut Input</strong> as its input.</li>
                    <li>Add three <strong>Get Dictionary Value</strong> actions, each using that dictionary. Set their keys to <code>title</code>, <code>start</code>, and <code>end</code>, respectively.</li>
                    <li>Add <strong>Add New Event</strong>. Insert the corresponding dictionary values as magic variables for its title, start date, and end date. If offered, set the start and end variables’ type to <strong>Date</strong>. Choose your calendar and set the alert to <strong>1 day before</strong>. Turn off “Show When Run” if available.</li>
                    <li>Tap <strong>Done</strong>. When saving an appointment here, allow the link to open Shortcuts and grant Calendar access if asked. Check the event and alert in Calendar.</li>
                  </ol>
                  <p>The Shortcut is needed once on each iPhone. The website cannot tell whether the event was added. Use “Download event” below if you prefer a Calendar file.</p>
                </details>
                {loading ? <Box className="future-empty"><p>Loading appointments…</p></Box> : loadFailed ? <Box className="future-empty"><p>Appointments could not be loaded.</p><button className="future-retry" type="button" onClick={() => setLoadAttempt((attempt) => attempt + 1)}>Try again</button></Box> : upcoming.length ? renderItems(upcoming) : <Box className="future-empty"><CalendarDays size={25} /><h3>Your diary is ready</h3><p>Saved upcoming appointments will appear here.</p></Box>}
                {past.length > 0 && <Box className="future-past"><p className="future-eyebrow">Previously</p><h2>Past appointments</h2>{renderItems(past)}</Box>}
              </Box>
            </Box>
            </>}
      </Box>
    </Box>
  );
};

export default FutureAppointments;
