import Box from "@mui/material/Box";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ClipboardCheck,
  FileText,
  ImagePlus,
  LayoutGrid,
  ReceiptIndianRupee,
} from "lucide-react";
import { loadBooking } from "../utils/booking";
import logo from "../assets/logo.png";
import AccountControl from "../components/AccountControl";
import "./admin-dashboard.css";

const BLACKOUT_KEY = "mbs_blackout_dates";

const tools = [
  {
    to: "/invoice-generator",
    title: "Invoice",
    description: "Create an invoice for your client.",
    action: "Create invoice",
    icon: ReceiptIndianRupee,
    group: "Documents",
  },
  {
    to: "/quotation-generator",
    title: "Quotation",
    description: "Prepare and share a price quotation.",
    action: "Create quotation",
    icon: FileText,
    group: "Documents",
  },
  {
    to: "/booking-confirmation",
    title: "Booking confirmation",
    description: "Confirm the booking details and payment.",
    action: "Create confirmation",
    icon: ClipboardCheck,
    group: "Documents",
  },
  {
    to: "/future-appointments",
    title: "Appointments",
    description: "Keep track of upcoming appointments.",
    action: "View appointments",
    icon: CalendarDays,
    group: "Manage",
  },
  {
    to: "/photo-manager",
    title: "Photo manager",
    description: "Upload, replace and reorder website photos.",
    action: "Manage photos",
    icon: ImagePlus,
    group: "Manage",
  },
];

const readBlockedDates = (): string[] => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(BLACKOUT_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
};

const Admin = () => {
  const [dates, setDates] = useState<string[]>(readBlockedDates);
  const [date, setDate] = useState("");
  const booking = loadBooking();

  const add = (event: FormEvent) => {
    event.preventDefault();
    if (!date || dates.includes(date)) return;
    const next = [...dates, date].sort();
    setDates(next);
    localStorage.setItem(BLACKOUT_KEY, JSON.stringify(next));
    setDate("");
  };
  const remove = (value: string) => {
    const next = dates.filter((item) => item !== value);
    setDates(next);
    localStorage.setItem(BLACKOUT_KEY, JSON.stringify(next));
  };

  return (
    <Box className="workspace-dashboard">
      <Box component="header" className="workspace-topbar">
        <Box className="workspace-topbar-inner">
          <Link to="/" className="workspace-brand"><img src={logo} alt="Makeup by Shreya" /></Link>
          <Box className="workspace-topbar-actions"><Link to="/" className="workspace-back">Back to website <ArrowRight size={14} aria-hidden="true" /></Link><AccountControl /></Box>
        </Box>
      </Box>
      <Box className="workspace-main">
        <Box className="workspace-intro">
          <Box>
            <p className="workspace-eyebrow">Your business, in one place</p>
            <h1>Welcome to your <em>workspace</em></h1>
            <p>Choose what you would like to work on today.</p>
          </Box>
          <span className="workspace-intro-icon" aria-hidden="true"><LayoutGrid size={28} /></span>
        </Box>

        <Box component="nav" aria-label="Business tools" className="workspace-sections">
          {["Documents", "Manage"].map((group) => (
            <Box component="section" key={group} className="workspace-group" aria-labelledby={`workspace-${group.toLowerCase()}`}>
              <Box className="workspace-group-heading">
                <Box>
                  <p className="workspace-eyebrow">{group === "Documents" ? "For your clients" : "For your business"}</p>
                  <h2 id={`workspace-${group.toLowerCase()}`}>{group === "Documents" ? "Create a document" : "Manage your business"}</h2>
                </Box>
              </Box>
              <Box className="workspace-tools">
                {tools.filter((tool) => tool.group === group).map(({ to, title, description, action, icon: Icon }) => (
                  <Link className="workspace-tool" to={to} key={to}>
                    <span className="workspace-tool-icon"><Icon size={21} aria-hidden="true" /></span>
                    <h3>{title}</h3>
                    <p>{description}</p>
                    <span className="workspace-tool-action">{action}<ArrowRight size={16} aria-hidden="true" /></span>
                  </Link>
                ))}
              </Box>
            </Box>
          ))}
        </Box>

        <Box component="section" className="workspace-local" aria-labelledby="workspace-local-title">
          <Box className="workspace-local-heading">
            <Box>
              <p className="workspace-eyebrow">On this browser</p>
              <h2 id="workspace-local-title">Availability & enquiries</h2>
              <p>These existing tools save information only on this browser and device.</p>
            </Box>
          </Box>
          <Box className="workspace-local-grid">
            <Box component="article" className="workspace-local-card">
              <CalendarDays size={20} aria-hidden="true" />
              <h3>Block a date</h3>
              <p>Mark dates as unavailable on this device.</p>
              <form className="workspace-date-form" onSubmit={add}>
                <label htmlFor="workspace-blocked-date">Select a date</label>
                <Box>
                  <input id="workspace-blocked-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
                  <button type="submit">Block date</button>
                </Box>
              </form>
              {dates.length === 0 ? <p className="workspace-empty">No dates blocked on this device.</p> : (
                <ul className="workspace-blocked-list">
                  {dates.map((value) => (
                    <li key={value}>
                      <span>{new Date(`${value}T12:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</span>
                      <button type="button" onClick={() => remove(value)} aria-label={`Remove ${value} from blocked dates`}>Remove</button>
                    </li>
                  ))}
                </ul>
              )}
            </Box>
            <Box component="article" className="workspace-local-card">
              <ClipboardCheck size={20} aria-hidden="true" />
              <h3>Latest enquiry</h3>
              {booking ? (
                <>
                  <p className="workspace-booking-name">{booking.name}</p>
                  <p>{booking.makeupType} · {booking.date}</p>
                  <span className="workspace-booking-status"><Check size={14} aria-hidden="true" /> {booking.status}</span>
                </>
              ) : (
                <p>There are no enquiries saved on this browser yet.</p>
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
export default Admin;
