import { useMemo } from "react";
import { CalendarDays, Check, Clock, MapPin, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import { loadBooking } from "../utils/booking";

const ClientPortal = () => {
  const booking = useMemo(() => loadBooking(), []);
  const whatsapp = booking ? `https://wa.me/917247874192?text=${encodeURIComponent(`Hi Shreya, I have a question about booking ${booking.reference}.`)}` : "#";

  if (!booking) return (
    <section className="portal-empty">
      <Sparkles size={30} />
      <p className="eyebrow">Your booking</p>
      <h1>Your beauty journey starts here.</h1>
      <p>Your appointment request will appear here after you send a booking request on this device.</p>
      <a href="/book-appointment">Create my booking</a>
    </section>
  );

  const checklist = ["Arrive with a clean, moisturised face", "Keep outfit and jewellery ready", "Share any skin sensitivities in advance", "Allow 15 minutes of buffer time"];

  return <section className="client-portal">
    <div className="portal-head">
      <div><p className="eyebrow">Your booking · {booking.reference}</p><h1>Hello, {booking.name.split(" ")[0]}.</h1><p>Your booking request is saved on this device.</p></div>
      <span><ShieldCheck size={18}/> {booking.status}</span>
    </div>
    <div className="portal-grid">
      <article className="portal-event">
        <p className="eyebrow">Your appointment</p><h2>{booking.makeupType}</h2>
        <div><CalendarDays/><span><small>Date</small>{new Date(`${booking.date}T12:00:00`).toLocaleDateString("en-IN", {day:"numeric",month:"long",year:"numeric"})}</span></div>
        <div><Clock/><span><small>Preferred time</small>{booking.time || "To be confirmed"}</span></div>
        {(booking.city || booking.venue) && <div><MapPin/><span><small>Location</small>{[booking.venue, booking.city].filter(Boolean).join(", ")}</span></div>}
        <a href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={17}/> Message on WhatsApp</a>
      </article>
      <article className="portal-checklist"><p className="eyebrow">Before your session</p><h2>Your preparation edit</h2>{checklist.map(item=><div key={item}><Check size={16}/><span>{item}</span></div>)}</article>
      {booking.inspiration.length > 0 && <article className="portal-inspiration"><p className="eyebrow">Your saved looks</p><h2>{booking.inspiration.length} saved {booking.inspiration.length === 1 ? "look" : "looks"}</h2><div>{booking.inspiration.slice(0,4).map(src=><img src={src} alt="Saved inspiration" key={src}/>)}</div><a href="/portfolio">View portfolio</a></article>}
    </div>
  </section>;
};

export default ClientPortal;
