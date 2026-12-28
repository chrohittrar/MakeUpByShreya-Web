import Box from "@mui/material/Box";
import { useMemo } from "react";
import { CalendarDays, Check, Clock, MapPin, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import { loadBooking } from "../utils/booking";

const ClientPortal = () => {
  const booking = useMemo(() => loadBooking(), []);
  const whatsapp = booking ? `https://wa.me/917247874192?text=${encodeURIComponent(`Hi Shreya, I have a question about booking ${booking.reference}.`)}` : "#";

  if (!booking) return (
    <Box component="section" className="portal-empty">
      <Sparkles size={30} />
      <Box component="p" className="eyebrow">Your booking</Box>
      <Box component="h1">Your beauty journey starts here.</Box>
      <Box component="p">Your appointment request will appear here after you send a booking request on this device.</Box>
      <a href="/book-appointment">Create my booking</a>
    </Box>
  );

  const checklist = ["Arrive with a clean, moisturised face", "Keep outfit and jewellery ready", "Share any skin sensitivities in advance", "Allow 15 minutes of buffer time"];

  return <Box component="section" className="client-portal">
    <Box className="portal-head">
      <Box><Box component="p" className="eyebrow">Your booking · {booking.reference}</Box><Box component="h1">Hello, {booking.name.split(" ")[0]}.</Box><Box component="p">Your booking request is saved on this device.</Box></Box>
      <Box component="span"><ShieldCheck size={18}/> {booking.status}</Box>
    </Box>
    <Box className="portal-grid">
      <Box component="article" className="portal-event">
        <Box component="p" className="eyebrow">Your appointment</Box><Box component="h2">{booking.makeupType}</Box>
        <Box><CalendarDays/><Box component="span"><Box component="small">Date</Box>{new Date(`${booking.date}T12:00:00`).toLocaleDateString("en-IN", {day:"numeric",month:"long",year:"numeric"})}</Box></Box>
        <Box><Clock/><Box component="span"><Box component="small">Preferred time</Box>{booking.time || "To be confirmed"}</Box></Box>
        {(booking.city || booking.venue) && <Box><MapPin/><Box component="span"><Box component="small">Location</Box>{[booking.venue, booking.city].filter(Boolean).join(", ")}</Box></Box>}
        <a href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={17}/> Message on WhatsApp</a>
      </Box>
      <Box component="article" className="portal-checklist"><Box component="p" className="eyebrow">Before your session</Box><Box component="h2">Your preparation edit</Box>{checklist.map(item=><Box key={item}><Check size={16}/><Box component="span">{item}</Box></Box>)}</Box>
      {booking.inspiration.length > 0 && <Box component="article" className="portal-inspiration"><Box component="p" className="eyebrow">Your saved looks</Box><Box component="h2">{booking.inspiration.length} saved {booking.inspiration.length === 1 ? "look" : "looks"}</Box><Box>{booking.inspiration.slice(0,4).map(src=><img src={src} alt="Saved inspiration" key={src}/>)}</Box><a href="/portfolio">View portfolio</a></Box>}
    </Box>
  </Box>;
};

export default ClientPortal;
