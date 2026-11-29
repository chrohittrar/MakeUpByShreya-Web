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
    <section className="booking-studio">
      <div className="booking-intro">
        <p className="eyebrow">Book your appointment</p>
        <h1>
          Plan your <em>beauty experience</em>
        </h1>
      </div>
      {!complete ? (
        <form
          className="booking-panel reserve-panel"
          onSubmit={submit}
          noValidate
        >
          <div className="reserve-layout">
            <div className="details-form">
              <div className="panel-heading">
                <CalendarCheck />
                <p className="eyebrow">Your booking request</p>
                <h2>Let’s get started.</h2>
                <p>
                  Choose your makeup type and tell us a little about your plans.
                </p>
              </div>
              <div className="field-grid">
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
                  {errors.makeupType && <small>{errors.makeupType}</small>}
                </label>
                <label>
                  Full name
                  <input
                    value={form.name}
                    onChange={(event) => update("name", event.target.value)}
                    placeholder="Your name"
                    autoComplete="name"
                  />
                  {errors.name && <small>{errors.name}</small>}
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
                  {errors.email && <small>{errors.email}</small>}
                </label>
                <label>
                  Mobile number
                  <div className="phone-field">
                    <span>+91</span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={form.phone}
                      onChange={(event) => update("phone", event.target.value)}
                      autoComplete="tel-national"
                    />
                  </div>
                  {errors.phone && <small>{errors.phone}</small>}
                </label>
                <label>
                  Preferred date
                  <input
                    type="date"
                    min={minDate}
                    value={form.date}
                    onChange={(event) => update("date", event.target.value)}
                  />
                  {errors.date && <small>{errors.date}</small>}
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
                  {errors.time && <small>{errors.time}</small>}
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
              </div>
              <label className="notes-label">
                Anything we should know?
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={(event) => update("message", event.target.value)}
                  placeholder="Your occasion, skin sensitivities, timings, or the look you love..."
                />
              </label>
            </div>
            <aside className="booking-summary">
              <p className="eyebrow">Your appointment</p>
              <h3>{form.makeupType || "Made for you"}</h3>
              <p>Every look begins with a conversation.</p>
              <hr />
              <small>
                Send your request and Shreya will personally confirm
                availability and discuss the details with you.
              </small>
              <button disabled={submitting}>
                {submitting ? "Sending your request…" : "Send booking request"}
                <ArrowRight />
              </button>
            </aside>
          </div>
        </form>
      ) : (
        <div className="booking-panel success-panel">
          <span className="success-icon">
            <Check />
          </span>
          <p className="eyebrow">Request saved · {complete.reference}</p>
          <h2>Your beauty date is in motion.</h2>
          <p>
            Your request is saved on this device. Shreya will personally confirm
            availability and the details with you.
          </p>
          {emailWarning && (
            <p className="integration-note">
              The email service did not respond. Please send the WhatsApp
              summary so Shreya receives your request.
            </p>
          )}
          <div>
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
          </div>
        </div>
      )}
      <div className="booking-trust">
        <span>
          <Check /> Personal consultation
        </span>
        <span>
          <Check /> Availability confirmed personally
        </span>
        <span>
          <Check /> Booking saved on this device
        </span>
      </div>
    </section>
  );
};
export default BookAppointment;
