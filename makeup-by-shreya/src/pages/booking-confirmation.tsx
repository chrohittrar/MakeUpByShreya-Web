import { useRef, useState } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { ArrowLeft, Download, Globe, LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";
import AccountControl from "../components/AccountControl";
import { FaInstagram, FaYoutube } from "react-icons/fa";
import confirmationLogo from "../assets/booking-confirmation-logo.png";
import waxStamp from "../assets/invoice-wax-stamp.png";
import "./quotation-generator.css";
import "./booking-confirmation.css";

const terms = [
  "Travel charges are to be borne by the client.",
  "A well-lit space is required for the setup to ensure a flawless experience.",
  "Please confirm and share venue details at least one week prior to the event.",
  "A consultation call will be scheduled once outfit and jewelry are finalized.",
];
const money = (amount: number) => `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(amount)}`;
const numberValue = (value: string) => Math.max(0, Number(value) || 0);
const ordinal = (day: number) => day % 100 >= 11 && day % 100 <= 13 ? "TH" : day % 10 === 1 ? "ST" : day % 10 === 2 ? "ND" : day % 10 === 3 ? "RD" : "TH";

const BookingConfirmation = () => {
  const previewRef = useRef<HTMLDivElement>(null);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [service, setService] = useState("");
  const [time, setTime] = useState("");
  const [venue, setVenue] = useState("");
  const [professional, setProfessional] = useState("");
  const [travel, setTravel] = useState("");
  const [advance, setAdvance] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  const balance = numberValue(professional) + numberValue(travel) - numberValue(advance);
  const hasAmounts = professional !== "" || travel !== "" || advance !== "";
  const dateParts = date ? date.split("-").map(Number) : null;
  const dateDisplay = dateParts ? new Date(dateParts[0], dateParts[1] - 1, dateParts[2]) : null;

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
      const protectedRanges: Array<[number, number]> = [];
      const protect = (box: DOMRect) => {
        if (box.height && box.width) protectedRanges.push([Math.floor((box.top - rect.top) * scale) - 2, Math.ceil((box.bottom - rect.top) * scale) + 2]);
      };
      const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node) {
        if (node.textContent?.trim()) {
          const range = document.createRange();
          range.selectNodeContents(node);
          Array.from(range.getClientRects()).forEach(protect);
        }
        node = walker.nextNode();
      }
      sheet.querySelectorAll("img").forEach((image) => protect((image.closest(".booking-confirmation-brand") ?? image).getBoundingClientRect()));
      let start = 0;
      while (start < canvas.height) {
        let end = Math.min(start + pagePixels, canvas.height);
        if (end < canvas.height) {
          // Move a page break above any line or image it would cut through.
          for (;;) {
            const crossed = protectedRanges.filter(([top, bottom]) => end > top && end < bottom);
            if (!crossed.length) break;
            const earlier = Math.min(...crossed.map(([top]) => top));
            if (earlier <= start) throw new Error("A preview element is too tall to fit on a page");
            end = earlier;
          }
        }
        const slice = document.createElement("canvas");
        slice.width = canvas.width;
        slice.height = end - start;
        const context = slice.getContext("2d");
        if (!context) throw new Error("Could not prepare PDF");
        context.fillStyle = "white";
        context.fillRect(0, 0, slice.width, slice.height);
        context.drawImage(canvas, 0, start, canvas.width, slice.height, 0, 0, slice.width, slice.height);
        if (start > 0) pdf.addPage();
        pdf.addImage(slice.toDataURL("image/jpeg", 0.96), "JPEG", 0, 0, 210, Math.min(297, slice.height * 210 / slice.width));
        start = end;
      }
      const filename = `${name.trim() || "Client"}-booking-confirmation`.replace(/[^a-z0-9-]+/gi, "-");
      pdf.save(`${filename}.pdf`);
    } catch {
      setDownloadError(true);
    } finally {
      setDownloading(false);
    }
  };

  const downloadButton = <button className="quotation-download" onClick={downloadPdf} disabled={downloading}>{downloading ? <LoaderCircle className="quotation-spinner" size={18} /> : <Download size={18} />}{downloading ? "Preparing PDF..." : "Download PDF"}</button>;

  return <main className="quotation-workspace booking-confirmation-workspace">
    <header className="quotation-toolbar"><div><div className="quotation-back-links"><Link to="/admin-services"><ArrowLeft size={15} /> Back to tools</Link><AccountControl disabled={downloading} /></div><h1>Booking confirmation</h1><p>Create a personalised confirmation for your client.</p></div>{downloadButton}</header>
    {downloadError && <p className="quotation-error" role="alert">Could not create the PDF. Please try again.</p>}
    <div className="quotation-layout"><section className="quotation-form" aria-label="Booking confirmation details">
      <div className="quote-form-section"><div className="quote-section-heading"><span>01</span><div><h2>Client &amp; booking</h2><p>Enter the details for the confirmation</p></div></div><div className="booking-form-fields">
        <label>Client name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Pragati" maxLength={100} /></label>
        <label>Booking date<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
        <label>Service<input value={service} onChange={(event) => setService(event.target.value)} placeholder="e.g. Engagement Makeup" maxLength={160} /></label>
        <label>Time slot<input value={time} onChange={(event) => setTime(event.target.value)} placeholder="e.g. 12:30 - 4:00" maxLength={100} /></label>
        <label>Venue<input value={venue} onChange={(event) => setVenue(event.target.value)} placeholder="e.g. Vrindavan" maxLength={160} /></label>
      </div></div>
      <div className="quote-form-section"><div className="quote-section-heading"><span>02</span><div><h2>Payment overview</h2><p>The balance is calculated automatically</p></div></div><div className="booking-form-fields">
        <label>Total professional charges (₹)<input type="number" min="0" step="0.01" value={professional} onChange={(event) => setProfessional(event.target.value)} placeholder="0" /></label>
        <label>Travel charges (₹)<input type="number" min="0" step="0.01" value={travel} onChange={(event) => setTravel(event.target.value)} placeholder="0" /></label>
        <label>Advance amount received (₹)<input type="number" min="0" step="0.01" value={advance} onChange={(event) => setAdvance(event.target.value)} placeholder="0" /></label>
        {hasAmounts && <p className="booking-form-balance">Balance due: <strong>{money(balance)}</strong></p>}
      </div></div>
    </section><section className="quotation-preview-column" aria-label="Booking confirmation preview"><div className="booking-mobile-download">{downloadButton}</div><div className="quotation-preview-label"><span>Live preview</span><span>A4 · PDF ready</span></div><div className="quotation-preview-shell"><div className="booking-confirmation-sheet" ref={previewRef}>
      <div className="booking-confirmation-content">
        <div className="booking-confirmation-head"><div className="booking-confirmation-brand"><img src={confirmationLogo} alt="Makeup by Shreya — Booking Confirmation" /></div><img className="booking-confirmation-seal" src={waxStamp} alt="" /></div>
        <div className="booking-confirmation-greeting"><h2>Hello {name.trim() || "Gorgeous"}</h2><p>YOUR BOOKING HAS BEEN SUCCESSFULLY <strong>CONFIRMED.</strong></p></div>
        <div className="booking-confirmation-details">{dateDisplay && dateParts && <div className="booking-confirmation-date"><strong>{dateParts[2]}<sup>{ordinal(dateParts[2])}</sup> {dateDisplay.toLocaleString("en-IN", { month: "long" }).toUpperCase()}</strong> {dateParts[0]}</div>}<div className="booking-confirmation-flourish">it is</div>{service.trim() && <p><strong>SERVICE</strong> {service}</p>}{time.trim() && <p><strong>TIME SLOT</strong> {time}</p>}{venue.trim() && <p><strong>VENUE</strong> {venue}</p>}</div>
        <div className="booking-confirmation-payment"><div className="booking-payment-heading"><strong>PAYMENT OVERVIEW</strong><strong>TOTAL</strong></div><div className="booking-payment-row"><span>Total Professional Charges</span><span>{professional !== "" ? money(numberValue(professional)) : ""}</span></div><div className="booking-payment-row"><span>Travel charges</span><span>{travel !== "" ? money(numberValue(travel)) : ""}</span></div><div className="booking-payment-row"><span>Advance Amount Received</span><span>{advance !== "" ? money(numberValue(advance)) : ""}</span></div><div className="booking-payment-row booking-payment-balance"><span>Balance Due Amount</span><strong>{hasAmounts ? money(balance) : ""}</strong></div></div>
        <div className="booking-confirmation-bottom"><div className="booking-confirmation-terms"><h3>TERMS &amp; PREPARATION DETAILS</h3><ul>{terms.map((term) => <li key={term}>{term}</li>)}</ul></div><p className="booking-confirmation-closing">LOOKING FORWARD TO GLAMMING YOU UP FOR YOUR SPECIAL OCCASION!</p></div>
      </div><div className="quotation-footer booking-confirmation-footer"><span><Globe size={14} /> makeupbyshreya.com</span><span><FaInstagram size={14} /> withh_shreya</span><span><FaYoutube size={16} /> makeupshreya</span></div>
    </div></div></section></div>
  </main>;
};

export default BookingConfirmation;
