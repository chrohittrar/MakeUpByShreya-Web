import Box from "@mui/material/Box";
import { ArrowUpRight } from "lucide-react";
import { FaInstagram } from "react-icons/fa";
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";

const Footer = () => (
  <Box component="footer" className="luxury-footer">
    <Box className="luxury-footer-lead">
      <p className="eyebrow light">Your date deserves intention</p>
      <h2>Let’s create something<br /><em>unforgettable.</em></h2>
      <Link to="/book-appointment">Begin your experience <ArrowUpRight size={17} /></Link>
    </Box>
    <Box className="luxury-footer-grid">
      <Box className="luxury-footer-brand"><img src={logo} alt="Makeup by Shreya" /><p>Refined makeup artistry for weddings, celebrations, and modern editorial moments.</p></Box>
      <Box><span className="footer-label">Explore</span><Link to="/portfolio">Portfolio</Link><Link to="/about">The Artist</Link><Link to="/classes">Private Classes</Link><Link to="/contact">Contact</Link></Box>
      <Box><span className="footer-label">Connect</span><a href="https://www.instagram.com/artistryby__shreya" target="_blank" rel="noreferrer"><FaInstagram size={14} /> Instagram</a><a href="mailto:makeupbyshreyasingh@gmail.com">Email</a><a href="tel:+917247874192">+91 72478 74192</a></Box>
      <Box><span className="footer-label">Based in</span><p>New Delhi, India</p><p>Available for destination bookings worldwide.</p></Box>
    </Box>
    <Box className="luxury-footer-bottom"><p>© {new Date().getFullYear()} Makeup by Shreya</p><Box><Link to="/privacy-policy">Privacy</Link><Link to="/terms-of-use">Terms</Link></Box><p>Designed &amp; developed by <a className="sevendecoder-link" href="https://sevendecoder.netlify.app/" target="_blank" rel="noopener noreferrer">Sevendecoder 🎧</a></p></Box>
  </Box>
);

export default Footer;
