export type Booking = {
  reference: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  makeupType: string;
  status: "Request received" | "Confirmed";
  message: string;
  city?: string;
  venue?: string;
  inspiration: string[];
  createdAt: string;
};

export const BOOKING_KEY = "mbs_booking";
export const INSPIRATION_KEY = "mbs_inspiration";

export const loadBooking = (): Booking | null => {
  try {
    const saved = JSON.parse(localStorage.getItem(BOOKING_KEY) || "null") as (Booking & { packageName?: string; occasion?: string }) | null;
    return saved ? { ...saved, makeupType: saved.makeupType || saved.packageName || saved.occasion || "Makeup appointment", inspiration: saved.inspiration || [] } : null;
  } catch { return null; }
};

export const loadInspiration = (): string[] => {
  try { return JSON.parse(localStorage.getItem(INSPIRATION_KEY) || "[]") as string[]; }
  catch { return []; }
};

export const createReference = () => `MBS-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

export const unavailableDates = (): string[] => {
  const dates: string[] = [];
  const cursor = new Date();
  for (let i = 0; i < 75; i += 1) {
    cursor.setDate(cursor.getDate() + 1);
    if (cursor.getDay() === 1 || cursor.getDay() === 2) dates.push(cursor.toISOString().split("T")[0]);
  }
  try {
    const custom = JSON.parse(localStorage.getItem("mbs_blackout_dates") || "[]") as string[];
    return Array.from(new Set([...dates, ...custom]));
  } catch { return dates; }
};
