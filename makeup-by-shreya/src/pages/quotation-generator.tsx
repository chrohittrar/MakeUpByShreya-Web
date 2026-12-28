import Box from "@mui/material/Box";
import { useMemo, useRef, useState } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { ArrowLeft, Download, Globe, LoaderCircle, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import AccountControl from "../components/AccountControl";
import { FaInstagram, FaYoutube } from "react-icons/fa";
import quotationReference from "../assets/quotation-template-reference.png";
import waxStamp from "../assets/invoice-wax-stamp.png";
import "./quotation-generator.css";

type Service = { id: number; name: string; quantity: string; amount: string };
type Event = { id: number; date: string; venue: string; services: Service[] };
type Charge = { id: number; label: string; amount: string };

const money = (value: number) => `₹ ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(value)}`;
const amountValue = (value: string) => Math.max(0, Number(value) || 0);
const displayDate = (value: string) => {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return `${Number(day)} ${date.toLocaleString("en-IN", { month: "long" }).toUpperCase()} ’${year.slice(-2)}`;
};
const defaultTerms = [
  "Travel charges are to be borne by the client.",
  "A well-lit space is required for the setup to ensure a flawless experience.",
  "Please confirm and share venue details at least one week prior to the event.",
  "A consultation call will be scheduled once outfit and jewelry are finalized.",
];

const QuotationGenerator = () => {
  const nextId = useRef(3);
  const previewRef = useRef<HTMLDivElement>(null);
  const [name, setName] = useState("Gorgeous");
  const [events, setEvents] = useState<Event[]>([{ id: 1, date: "", venue: "", services: [{ id: 2, name: "", quantity: "", amount: "" }] }]);
  const [charges, setCharges] = useState<Charge[]>([]);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  const subtotal = useMemo(() => events.reduce((sum, event) => sum + event.services.reduce((n, service) => n + amountValue(service.amount), 0), 0), [events]);
  const total = subtotal + charges.reduce((sum, charge) => sum + amountValue(charge.amount), 0);
  const hasServiceAmounts = events.some((event) => event.services.some((service) => service.amount !== ""));
  const visibleCharges = charges.filter((charge) => charge.label.trim() || charge.amount !== "");
  const hasAmounts = hasServiceAmounts || visibleCharges.some((charge) => charge.amount !== "");
  const visibleEvents = events.map((event) => ({ ...event, services: event.services.filter((service) => service.name.trim() || service.quantity || service.amount !== "") })).filter((event) => event.date || event.venue.trim() || event.services.length);

  const updateEvent = (id: number, patch: Partial<Event>) => setEvents((current) => current.map((event) => event.id === id ? { ...event, ...patch } : event));
  const updateService = (eventId: number, serviceId: number, patch: Partial<Service>) => setEvents((current) => current.map((event) => event.id === eventId ? { ...event, services: event.services.map((service) => service.id === serviceId ? { ...service, ...patch } : service) } : event));
  const addEvent = () => setEvents((current) => [...current, { id: nextId.current++, date: "", venue: "", services: [{ id: nextId.current++, name: "", quantity: "", amount: "" }] }]);
  const addService = (eventId: number) => setEvents((current) => current.map((event) => event.id === eventId ? { ...event, services: [...event.services, { id: nextId.current++, name: "", quantity: "", amount: "" }] } : event));

  const downloadPdf = async () => {
    const sheet = previewRef.current;
    if (!sheet || downloading) return;
    setDownloading(true);
    setDownloadError(false);
    try {
      await document.fonts.ready;
      const canvas = await html2canvas(sheet, { scale: 2, backgroundColor: "#fff", useCORS: true, logging: false });
      const rect = sheet.getBoundingClientRect();
      const scale = canvas.width / rect.width;
      const pagePixels = Math.ceil(canvas.width * 297 / 210);
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const bottom = sheet.querySelector<HTMLElement>(".quotation-bottom");
      if (!bottom) throw new Error("Could not find quotation terms");
      const bottomStart = Math.round((bottom.getBoundingClientRect().top - rect.top) * scale);
      const bottomHeight = canvas.height - bottomStart;
      if (bottomHeight > pagePixels) throw new Error("Quotation footer is too tall");
      const boundaries = Array.from(sheet.querySelectorAll<HTMLElement>("[data-break]"))
        .flatMap((element) => { const box = element.getBoundingClientRect(); return [Math.round((box.top - rect.top) * scale), Math.round((box.bottom - rect.top) * scale)]; })
        .filter((position) => position > 0 && position < bottomStart).sort((a, b) => a - b);
      // A row boundary in one column can cross a wrapped line in the other.
      // Avoid cutting through any visible line of text or image when paginating.
      const protectedRanges: Array<[number, number]> = [];
      const protect = (box: DOMRect) => {
        if (box.height > 0 && box.width > 0) {
          protectedRanges.push([Math.floor((box.top - rect.top) * scale) - 2, Math.ceil((box.bottom - rect.top) * scale) + 2]);
        }
      };
      const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
      let textNode = walker.nextNode();
      while (textNode) {
        if (textNode.textContent?.trim()) {
          const range = document.createRange();
          range.selectNodeContents(textNode);
          Array.from(range.getClientRects()).forEach(protect);
        }
        textNode = walker.nextNode();
      }
      sheet.querySelectorAll("img").forEach((image) => protect((image.closest(".quotation-brand") ?? image).getBoundingClientRect()));
      const isSafeBreak = (point: number) => !protectedRanges.some(([top, bottom]) => point > top && point < bottom);
      const safeFallback = (limit: number, start: number) => {
        let point = limit;
        for (;;) {
          const crossed = protectedRanges.filter(([top, bottom]) => point > top && point < bottom);
          if (!crossed.length) return point;
          const earlier = Math.min(...crossed.map(([top]) => top));
          if (earlier <= start) return limit; // A single element exceeds a page.
          point = earlier;
        }
      };
      const addSlice = (from: number, to: number, y: number) => {
        if (to <= from) return;
        const slice = document.createElement("canvas");
        slice.width = canvas.width;
        slice.height = to - from;
        const context = slice.getContext("2d");
        if (!context) throw new Error("Could not prepare PDF");
        context.fillStyle = "white";
        context.fillRect(0, 0, slice.width, slice.height);
        context.drawImage(canvas, 0, from, canvas.width, slice.height, 0, 0, slice.width, slice.height);
        const height = Math.min(297, slice.height * 210 / slice.width);
        pdf.addImage(slice.toDataURL("image/jpeg", 0.96), "JPEG", 0, y, 210, height);
      };
      let start = 0;
      while (bottomStart - start + bottomHeight > pagePixels) {
        const limit = Math.min(start + pagePixels, bottomStart);
        const candidate = boundaries.filter((point) => point > start + pagePixels * 0.25 && point <= limit && isSafeBreak(point)).at(-1);
        const end = candidate ?? safeFallback(limit, start);
        addSlice(start, end, 0);
        pdf.addPage();
        start = end;
      }
      addSlice(start, bottomStart, 0);
      addSlice(bottomStart, canvas.height, 297 - Math.min(297, bottomHeight * 210 / canvas.width));
      const filename = `${name.trim() || "Client"}-quotation`.replace(/[^a-z0-9-]+/gi, "-");
      pdf.save(`${filename}.pdf`);
    } catch {
      setDownloadError(true);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Box component="main" className="quotation-workspace">
      <Box component="header" className="quotation-toolbar">
        <Box><Box className="quotation-back-links"><Link to="/admin-services"><ArrowLeft size={15} /> Back to tools</Link><AccountControl disabled={downloading} /></Box><h1>Quotation designer</h1><p>Create a personalised booking quotation. All details can be left blank.</p></Box>
        <button className="quotation-download" onClick={downloadPdf} disabled={downloading}>{downloading ? <LoaderCircle className="quotation-spinner" size={18} /> : <Download size={18} />}{downloading ? "Preparing PDF..." : "Download PDF"}</button>
      </Box>
      {downloadError && <p className="quotation-error" role="alert">Could not create the PDF. Please try again.</p>}
      <Box className="quotation-layout">
        <Box component="section" className="quotation-form" aria-label="Quotation details">
          <Box className="quote-form-section"><Box className="quote-section-heading"><span>01</span><Box><h2>Greeting</h2><p>Personalise the greeting</p></Box></Box><label>Client name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Gorgeous" /></label></Box>
          <Box className="quote-form-section"><Box className="quote-section-heading"><span>02</span><Box><h2>Dates & services</h2><p>Add as many dates and services as you need</p></Box></Box>
            <Box className="quote-editor-list">{events.map((event, eventIndex) => <Box className="quote-event-editor" key={event.id}>
              <Box className="quote-editor-title"><strong>Date {eventIndex + 1}</strong><button onClick={() => setEvents((current) => current.filter((item) => item.id !== event.id))} aria-label={`Remove date ${eventIndex + 1}`}><Trash2 size={16} /></button></Box>
              <Box className="quote-fields-two"><label>Event date<input type="date" value={event.date} onChange={(e) => updateEvent(event.id, { date: e.target.value })} /></label><label>Venue<input value={event.venue} onChange={(e) => updateEvent(event.id, { venue: e.target.value })} placeholder="e.g. Park Plaza Faridabad" /></label></Box>
              {event.services.map((service, index) => <Box className="quote-service-editor" key={service.id}><Box className="quote-editor-title"><strong>Service {index + 1}</strong><button onClick={() => updateEvent(event.id, { services: event.services.filter((item) => item.id !== service.id) })} aria-label={`Remove service ${index + 1} from date ${eventIndex + 1}`}><Trash2 size={16} /></button></Box><label>Service name<input value={service.name} onChange={(e) => updateService(event.id, service.id, { name: e.target.value })} placeholder="e.g. Party Makeup" /></label><Box className="quote-fields-two"><label>Number of people<input type="number" min="1" step="1" value={service.quantity} onChange={(e) => updateService(event.id, service.id, { quantity: e.target.value })} placeholder="Optional" /></label><label>Total charge (₹)<input type="number" min="0" step="0.01" value={service.amount} onChange={(e) => updateService(event.id, service.id, { amount: e.target.value })} placeholder="Optional" /></label></Box></Box>)}
              <button className="quote-add" onClick={() => addService(event.id)}><Plus size={16} /> Add service</button>
            </Box>)}</Box><button className="quote-add" onClick={addEvent}><Plus size={16} /> Add date</button>
          </Box>
          <Box className="quote-form-section"><Box className="quote-section-heading"><span>03</span><Box><h2>Additional charges</h2><p>For travel or any other charge</p></Box></Box><Box className="quote-editor-list">{charges.map((charge, index) => <Box className="quote-service-editor" key={charge.id}><Box className="quote-editor-title"><strong>Charge {index + 1}</strong><button onClick={() => setCharges((current) => current.filter((item) => item.id !== charge.id))} aria-label={`Remove charge ${index + 1}`}><Trash2 size={16} /></button></Box><Box className="quote-fields-two"><label>Description<input value={charge.label} onChange={(e) => setCharges((current) => current.map((item) => item.id === charge.id ? { ...item, label: e.target.value } : item))} placeholder="e.g. Travel (approx.)" /></label><label>Amount (₹)<input type="number" min="0" step="0.01" value={charge.amount} onChange={(e) => setCharges((current) => current.map((item) => item.id === charge.id ? { ...item, amount: e.target.value } : item))} placeholder="Optional" /></label></Box></Box>)}</Box><button className="quote-add" onClick={() => setCharges((current) => [...current, { id: nextId.current++, label: "", amount: "" }])}><Plus size={16} /> Add charge</button></Box>

        </Box>
        <Box component="section" className="quotation-preview-column" aria-label="Quotation preview"><button className="quotation-download quotation-preview-download" onClick={downloadPdf} disabled={downloading}>{downloading ? <LoaderCircle className="quotation-spinner" size={18} /> : <Download size={18} />}{downloading ? "Preparing PDF..." : "Download PDF"}</button><Box className="quotation-preview-label"><span>Live preview</span><span>A4 · PDF ready</span></Box><Box className="quotation-preview-shell"><Box className="quotation-sheet" ref={previewRef}>
          <Box className="quotation-content"><Box className="quotation-head" data-break><Box className="quotation-brand"><img src={quotationReference} alt="Makeup by Shreya — Booking Quotation" /></Box><img className="quotation-seal" src={waxStamp} alt="" /></Box>
          {name.trim() && <Box className="quotation-greeting" data-break><h2>Hello {name.trim()}</h2><p>YOUR BOOKING <strong>QUOTATION</strong></p></Box>}
          <Box className="quotation-events">{visibleEvents.map((event) => <Box className="quotation-event" key={event.id} data-break><Box className="quotation-event-details">{event.date && <Box className="quotation-date">{displayDate(event.date)}</Box>}{event.venue.trim() && <Box className="quotation-venue"><span>VENUE </span>{event.venue}</Box>}</Box>{event.services.length > 0 && <Box className="quotation-service-list"><h3>SERVICES</h3>{event.services.map((service) => <Box className="quotation-service" key={service.id} data-break><span>{service.name}{service.quantity && Number(service.quantity) !== 1 ? ` x${service.quantity}` : ""}</span>{service.amount !== "" && <strong>{money(amountValue(service.amount))}</strong>}</Box>)}</Box>}</Box>)}</Box>
          {(hasAmounts || visibleCharges.length > 0) && <Box className="quotation-overview" data-break><Box className="quotation-overview-heading"><strong>PAYMENT OVERVIEW</strong><strong>TOTAL</strong></Box>{hasServiceAmounts && <Box className="quotation-overview-row" data-break><span>Total Professional Charges</span><span>{money(subtotal)}</span></Box>}{visibleCharges.map((charge) => <Box className="quotation-overview-row" key={charge.id} data-break><span>{charge.label}</span><span>{charge.amount !== "" ? money(amountValue(charge.amount)) : ""}</span></Box>)}{hasAmounts && <Box className="quotation-overview-row" data-break><span>Total Charges</span><span>{money(total)}</span></Box>}</Box>}
          <Box className="quotation-bottom" data-break>
            <Box className="quotation-terms"><h3>TERMS &amp; PREPARATION DETAILS</h3><ul>{defaultTerms.map((line) => <li key={line}>{line}</li>)}</ul></Box>
            <p className="quotation-closing">LOOKING FORWARD TO GLAMMING YOU UP FOR YOUR SPECIAL OCCASION!</p>
          </Box></Box>
          <Box className="quotation-footer" data-break><span><Globe size={14} /> makeupbyshreya.com</span><span><FaInstagram size={14} /> withh_shreya</span><span><FaYoutube size={16} /> makeupshreya</span></Box>
        </Box></Box></Box>
      </Box>
    </Box>
  );
};

export default QuotationGenerator;
