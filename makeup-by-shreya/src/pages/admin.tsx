import { useState } from "react";
import { CalendarDays, Check, Database, LockKeyhole } from "lucide-react";
import { loadBooking } from "../utils/booking";

const BLACKOUT_KEY="mbs_blackout_dates";
const Admin = () => {
  const [dates,setDates]=useState<string[]>(()=>JSON.parse(localStorage.getItem(BLACKOUT_KEY)||"[]"));
  const [date,setDate]=useState(""); const booking=loadBooking();
  const add=()=>{if(!date||dates.includes(date))return;const next=[...dates,date].sort();setDates(next);localStorage.setItem(BLACKOUT_KEY,JSON.stringify(next));setDate("")};
  return <section className="admin-page"><div className="admin-head"><div><p className="eyebrow">Business dashboard</p><h1>Bookings & availability</h1><p>Manage this-device availability now. Connect Supabase before using this across multiple devices.</p></div><span><LockKeyhole/> Private route foundation</span></div><div className="admin-grid"><article><CalendarDays/><p className="eyebrow">Availability</p><h2>Block a date</h2><div className="admin-date"><input type="date" value={date} onChange={e=>setDate(e.target.value)}/><button onClick={add}>Block date</button></div>{dates.map(x=><div className="blocked-row" key={x}><span>{new Date(`${x}T12:00:00`).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})}</span><button onClick={()=>{const next=dates.filter(d=>d!==x);setDates(next);localStorage.setItem(BLACKOUT_KEY,JSON.stringify(next))}}>Remove</button></div>)}</article><article><Database/><p className="eyebrow">Latest enquiry</p>{booking?<><h2>{booking.name}</h2><p>{booking.makeupType} · {booking.date}</p><span className="admin-status"><Check/> {booking.status}</span></>:<><h2>No saved enquiry</h2><p>Bookings submitted on this browser will appear here until the production database is connected.</p></>}</article></div><p className="admin-note"><strong>Production connection required:</strong> Supabase authentication/database, server-side Razorpay order verification, and a WhatsApp or email automation provider need private credentials and server functions.</p></section>;
};
export default Admin;
