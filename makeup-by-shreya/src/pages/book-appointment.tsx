import Box from "@mui/material/Box";
import { useMemo, useState } from "react";
import emailjs from "@emailjs/browser";
import { ArrowRight, CalendarCheck, Check, MessageCircle } from "lucide-react";
import {
  BOOKING_KEY,
  createReference,
  unavailableDates,
  type Booking,
} from "../utils/booking";

type FormData = {
  name: string;
  email: string;
  phone: string;
  makeupType: string;
  date: string;
  time: string;
  city: string;
  venue: string;
  message: string;
};
const initialForm: FormData = {
  name: "",
  email: "",
  phone: "",
  makeupType: "",
  date: "",
  time: "",
  city: "",
  venue: "",
  message: "",
};
const makeupTypes = [
  "Bridal Makeup",
  "Engagement & Pre-Bridal Makeup",
  "Party & Occasion Makeup",
  "Photoshoot Makeup",
  "Other",
];

const BookAppointment = () => {
  const [form, setForm] = useState<FormData>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [complete, setComplete] = useState<Booking | null>(null);
  const [emailWarning, setEmailWarning] = useState(false);
  const blocked = useMemo(() => unavailableDates(), []);
  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const update = (key: keyof FormData, value: string) =>
    setForm((current) => ({
      ...current,
      [key]: key === "phone" ? value.replace(/\D/g, "") : value,
    }));
  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.makeupType) next.makeupType = "Choose a type of makeup";
    if (!form.name.trim()) next.name = "Please enter your name";
    if (!/^\S+@\S+\.\S+$/.test(form.email))
      next.email = "Please enter a valid email";
    if (form.phone.length !== 10) next.phone = "Enter a 10-digit mobile number";
    if (!form.date) next.date = "Choose your preferred date";
    else if (form.date < minDate) next.date = "Choose a future date";
    else if (blocked.includes(form.date))
      next.date = "This date is unavailable";
    if (!form.time) next.time = "Choose a preferred time";
    setErrors(next);
    return !Object.keys(next).length;
  };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const booking: Booking = {
      ...form,
      reference: createReference(),
      status: "Request received",
      inspiration: [],
      createdAt: new Date().toISOString(),
    };
    try {
      await emailjs.send(
        "service_tr6ui8b",
        "template_x8i6l49",
        {
          ...form,
          phone: `+91${form.phone}`,
          occasion: form.makeupType,
          message: `${form.message}\nMakeup type: ${form.makeupType}\nRef: ${booking.reference}`,
        },
        "rVMdZGNoP1slacwDZ",
      );
    } catch {
      setEmailWarning(true);
    }
    localStorage.setItem(BOOKING_KEY, JSON.stringify(booking));
    setComplete(booking);
    setSubmitting(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const whatsapp = complete
    ? `https://wa.me/917247874192?text=${encodeURIComponent(`Hi Shreya, I just sent booking ${complete.reference} for ${complete.makeupType} on ${complete.date}.`)}`
    : "#";

  return (
    <Box component="section" className="booking-studio">
      <Box className="booking-intro">
        <Box component="p" className="eyebrow">Book your appointment</Box>
        <Box component="h1">
          Plan your <em>beauty experience</em>
        </Box>
      </Box>
      {!complete ? (
        <form
          className="booking-panel reserve-panel"
          onSubmit={submit}
          noValidate
        >
          <Box className="reserve-layout">
            <Box className="details-form">
              <Box className="panel-heading">
                <CalendarCheck />
                <Box component="p" className="eyebrow">Your booking request</Box>
                <Box component="h2">Let’s get started.</Box>
                <Box component="p">
                  Choose your makeup type and tell us a little about your plans.
                </Box>
              </Box>
              <Box className="field-grid">
                <label>
                  Type of makeup
                  <select
                    value={form.makeupType}
                    onChange={(event) =>
                      update("makeupType", event.target.value)
                    }
                  >
                    <option value="">Select makeup type</option>
                    {makeupTypes.map((type) => (
                      <option key={type}>{type}</option>
                    ))}
                  </select>
                  {errors.makeupType && <Box component="small">{errors.makeupType}</Box>}
                </label>
                <label>
                  Full name
                  <input
                    value={form.name}
                    onChange={(event) => update("name", event.target.value)}
                    placeholder="Your name"
                    autoComplete="name"
                  />
                  {errors.name && <Box component="small">{errors.name}</Box>}
                </label>
                <label>
                  Email
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) => update("email", event.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                  {errors.email && <Box component="small">{errors.email}</Box>}
                </label>
                <label>
                  Mobile number
                  <Box className="phone-field">
                    <Box component="span">+91</Box>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={form.phone}
                      onChange={(event) => update("phone", event.target.value)}
                      autoComplete="tel-national"
                    />
                  </Box>
                  {errors.phone && <Box component="small">{errors.phone}</Box>}
                </label>
                <label>
                  Preferred date
                  <input
                    type="date"
                    min={minDate}
                    value={form.date}
                    onChange={(event) => update("date", event.target.value)}
                  />
                  {errors.date && <Box component="small">{errors.date}</Box>}
                </label>
                <label>
                  Preferred time
                  <select
                    value={form.time}
                    onChange={(event) => update("time", event.target.value)}
                  >
                    <option value="">Select time</option>
                    {["07:00", "09:00", "11:00", "13:00", "15:00", "17:00"].map(
                      (time) => (
                        <option key={time}>{time}</option>
                      ),
                    )}
                  </select>
                  {errors.time && <Box component="small">{errors.time}</Box>}
                </label>
                <label>
                  Event city
                  <input
                    value={form.city}
                    onChange={(event) => update("city", event.target.value)}
                    placeholder="Delhi, Jaipur, Goa..."
                  />
                </label>
                <label>
                  Venue
                  <input
                    value={form.venue}
                    onChange={(event) => update("venue", event.target.value)}
                    placeholder="Venue name, if known"
                  />
                </label>
              </Box>
              <label className="notes-label">
                Anything we should know?
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={(event) => update("message", event.target.value)}
                  placeholder="Your occasion, skin sensitivities, timings, or the look you love..."
                />
              </label>
            </Box>
            <Box component="aside" className="booking-summary">
              <Box component="p" className="eyebrow">Your appointment</Box>
              <Box component="h3">{form.makeupType || "Made for you"}</Box>
              <Box component="p">Every look begins with a conversation.</Box>
              <hr />
              <Box component="small">
                Send your request and Shreya will personally confirm
                availability and discuss the details with you.
              </Box>
              <button disabled={submitting}>
                {submitting ? "Sending your request…" : "Send booking request"}
                <ArrowRight />
              </button>
            </Box>
          </Box>
        </form>
      ) : (
        <Box className="booking-panel success-panel">
          <Box component="span" className="success-icon">
            <Check />
          </Box>
          <Box component="p" className="eyebrow">Request saved · {complete.reference}</Box>
          <Box component="h2">Your beauty date is in motion.</Box>
          <Box component="p">
            Your request is saved on this device. Shreya will personally confirm
            availability and the details with you.
          </Box>
          {emailWarning && (
            <Box component="p" className="integration-note">
              The email service did not respond. Please send the WhatsApp
              summary so Shreya receives your request.
            </Box>
          )}
          <Box>
            <a className="primary-action" href="/my-booking">
              Open my booking <ArrowRight />
            </a>
            <a
              className="secondary-action"
              href={whatsapp}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle /> Send WhatsApp summary
            </a>
          </Box>
        </Box>
      )}
      <Box className="booking-trust">
        <Box component="span">
          <Check /> Personal consultation
        </Box>
        <Box component="span">
          <Check /> Availability confirmed personally
        </Box>
        <Box component="span">
          <Check /> Booking saved on this device
        </Box>
      </Box>
    </Box>
  );
};
export default BookAppointment;
