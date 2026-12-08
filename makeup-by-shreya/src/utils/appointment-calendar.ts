import type { Appointment } from "./appointments";

// iCalendar TEXT values must not be allowed to introduce new properties.
function escapeText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

// RFC 5545 limits content lines to 75 octets, including the leading space on
// continuation lines. Iterate by code point so UTF-8 characters stay intact.
function foldLine(line: string): string {
  const encoder = new TextEncoder();
  const lines: string[] = [];
  let current = "";
  let bytes = 0;

  for (const character of line) {
    const size = encoder.encode(character).length;
    if (bytes + size > 75) {
      lines.push(current);
      current = " ";
      bytes = 1;
    }
    current += character;
    bytes += size;
  }
  lines.push(current);
  return lines.join("\r\n");
}

function calendarTime(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error("The appointment has an invalid date or time.");
  }
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export function buildAppointmentCalendar(appointment: Appointment): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Makeup by Shreya//Appointments//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${escapeText(appointment.id)}@makeupbyshreya`,
    `DTSTAMP:${calendarTime(new Date())}`,
    `DTSTART:${calendarTime(appointment.starts_at)}`,
    `DTEND:${calendarTime(appointment.ends_at)}`,
    `SUMMARY:${escapeText(appointment.title)}`,
  ];

  if (appointment.location) lines.push(`LOCATION:${escapeText(appointment.location)}`);
  if (appointment.notes) lines.push(`DESCRIPTION:${escapeText(appointment.notes)}`);

  lines.push(
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Appointment reminder",
    "TRIGGER:-P1D",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  );

  return `${lines.map(foldLine).join("\r\n")}\r\n`;
}

export function downloadAppointmentCalendar(appointment: Appointment): void {
  const calendar = buildAppointmentCalendar(appointment);
  const url = URL.createObjectURL(new Blob([calendar], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "appointment.ics";
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Keep the URL alive long enough for iOS Safari to start opening the file.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
