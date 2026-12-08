import { supabase } from "./supabase";

/** Calendar data shared between the diary and iPhone Shortcut. */
export type Appointment = {
  id: string;
  title: string;
  starts_at: string;
  ends_at: string;
  location: string;
  notes: string;
  created_at: string;
};

export type AppointmentInput = Pick<Appointment, "title" | "starts_at" | "ends_at" | "location" | "notes">;

const STORAGE_KEY = "mbs_future_appointments";

function validInput(value: unknown): value is AppointmentInput {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  if (typeof item.title !== "string" || !item.title.trim() ||
      typeof item.starts_at !== "string" || typeof item.ends_at !== "string" ||
      typeof item.location !== "string" || typeof item.notes !== "string") return false;
  const start = Date.parse(item.starts_at);
  const end = Date.parse(item.ends_at);
  return Number.isFinite(start) && Number.isFinite(end) && end > start;
}

function validAppointment(value: unknown): value is Appointment {
  if (!validInput(value)) return false;
  const item = value as Appointment & Record<string, unknown>;
  return typeof item.id === "string" && item.id.length > 0 &&
    typeof item.created_at === "string" && Number.isFinite(Date.parse(item.created_at));
}

function readAppointments(): Appointment[] {
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    throw new Error("Could not access browser storage. Check your browser settings and try again.");
  }
  if (raw === null) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error("Saved appointment data could not be read. It has not been changed.");
  }
  if (!Array.isArray(data) || !data.every(validAppointment) || new Set(data.map((item) => item.id)).size !== data.length) {
    throw new Error("Saved appointment data is invalid. It has not been changed.");
  }
  return data;
}

function requireValidInput(input: AppointmentInput): void {
  if (!validInput(input)) throw new Error("Please enter a title and make sure the end time is after the start time.");
}

// Existing browser data is read only for a user-initiated import. It is never
// cleared, including after a successful import.
export function getLocalAppointments(): Appointment[] {
  return readAppointments();
}

async function authenticatedClient(expectedUserId: string) {
  if (!supabase) throw new Error("Supabase is not configured. See the setup instructions.");
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new Error("Please sign in to access appointments.");
  if (data.user.id !== expectedUserId) throw new Error("Your account changed. Please try again.");
  return { client: supabase, userId: expectedUserId };
}

function failed(action: string, error: { message: string } | null): never {
  throw new Error(`${action}: ${error?.message || "Appointment not found or access denied."}`);
}

const columns = "id,title,starts_at,ends_at,location,notes,created_at";

export async function listAppointments(expectedUserId: string): Promise<Appointment[]> {
  const { client, userId } = await authenticatedClient(expectedUserId);
  const { data, error } = await client.from("appointments").select(columns).eq("owner_id", userId).order("starts_at");
  if (error) failed("Could not load appointments", error);
  return data as Appointment[];
}

export async function createAppointment(input: AppointmentInput, expectedUserId: string): Promise<Appointment> {
  requireValidInput(input);
  const { client, userId } = await authenticatedClient(expectedUserId);
  const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const { data, error } = await client.from("appointments")
    .insert({ ...input, id, owner_id: userId }).select(columns).single();
  if (error) failed("Could not save appointment", error);
  return data as Appointment;
}

export async function updateAppointment(id: string, input: AppointmentInput, expectedUserId: string): Promise<Appointment> {
  requireValidInput(input);
  const { client, userId } = await authenticatedClient(expectedUserId);
  const { data, error } = await client.from("appointments").update(input)
    .eq("owner_id", userId).eq("id", id).select(columns).single();
  if (error) failed("Could not update appointment", error);
  return data as Appointment;
}

export async function deleteAppointment(id: string, expectedUserId: string): Promise<void> {
  const { client, userId } = await authenticatedClient(expectedUserId);
  const { data, error } = await client.from("appointments").delete()
    .eq("owner_id", userId).eq("id", id).select("id").maybeSingle();
  if (error || !data) failed("Could not delete appointment", error);
}

/** Add only missing browser records. A retry never overwrites server edits. */
export async function importLocalAppointments(expectedUserId: string): Promise<number> {
  const appointments = getLocalAppointments();
  if (!appointments.length) return 0;
  const { client, userId } = await authenticatedClient(expectedUserId);
  const rows = appointments.map((appointment) => ({ ...appointment, owner_id: userId }));
  const { data, error } = await client.from("appointments")
    .upsert(rows, { onConflict: "owner_id,id", ignoreDuplicates: true }).select("id");
  if (error) failed("Could not import browser appointments", error);
  return data.length;
}
