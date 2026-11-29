import { ArrowUpRight } from "lucide-react";
import { FaInstagram } from "react-icons/fa";
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";

const Footer = () => (
  <footer className="luxury-footer">
    <div className="luxury-footer-lead">
      <p className="eyebrow light">Your date deserves intention</p>
      <h2>Let’s create something<br /><em>unforgettable.</em></h2>
      <Link to="/book-appointment">Begin your experience <ArrowUpRight size={17} /></Link>
    </div>
    <div className="luxury-footer-grid">
      <div className="luxury-footer-brand"><img src={logo} alt="Makeup by Shreya" /><p>Refined makeup artistry for weddings, celebrations, and modern editorial moments.</p></div>
      <div><span className="footer-label">Explore</span><Link to="/portfolio">Portfolio</Link><Link to="/about">The Artist</Link><Link to="/classes">Private Classes</Link><Link to="/contact">Contact</Link></div>
      <div><span className="footer-label">Connect</span><a href="https://www.instagram.com/artistryby__shreya" target="_blank" rel="noreferrer"><FaInstagram size={14} /> Instagram</a><a href="mailto:makeupbyshreyasingh@gmail.com">Email</a><a href="tel:+917247874192">+91 72478 74192</a></div>
      <div><span className="footer-label">Based in</span><p>New Delhi, India</p><p>Available for destination bookings worldwide.</p></div>
    </div>
    <div className="luxury-footer-bottom"><p>© {new Date().getFullYear()} Makeup by Shreya</p><div><Link to="/privacy-policy">Privacy</Link><Link to="/terms-of-use">Terms</Link></div><p>Designed &amp; developed by <a className="sevendecoder-link" href="https://sevendecoder.netlify.app/" target="_blank" rel="noopener noreferrer">Sevendecoder 🎧</a></p></div>
  </footer>
);

export default Footer;
