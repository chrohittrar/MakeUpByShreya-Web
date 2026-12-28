import Box from "@mui/material/Box";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import logo from "../assets/logo.png";

const links = [
  { label: "Services", path: "/services/bridal" },
  { label: "Portfolio", path: "/portfolio" },
  { label: "The Artist", path: "/about" },
  { label: "Classes", path: "/classes" },
  { label: "Contact", path: "/contact" },
  { label: "My Booking", path: "/my-booking" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <div className="price-notice" role="note">
        <Link to="/book-appointment">
          <span className="price-track">
            {Array.from({ length: 8 }, (_, index) => (
              <span key={index} aria-hidden={index !== 0}>
                Our prices will increase on 1 January. <span className="price-cta">Book now at current prices</span>
              </span>
            ))}
          </span>
        </Link>
      </div>
      <div className="nav-anchor">
        <Box component="header" className={`luxury-nav ${scrolled || pathname !== "/" ? "is-solid" : ""}`}>
          <Link to="/" className="luxury-nav-logo" aria-label="Makeup by Shreya home"><img src={logo} alt="Makeup by Shreya" /></Link>
          <Box component="nav" className="luxury-nav-links" aria-label="Main navigation">
            {links.map((item) => <Link key={item.path} to={item.path} className={pathname === item.path ? "active" : ""}>{item.label}</Link>)}
          </Box>
          <Link to="/book-appointment" className="luxury-nav-cta">Book an experience <ArrowUpRight size={15} /></Link>
          <button className="luxury-menu-button" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={22} strokeWidth={1.5} /></button>
        </Box>
      </div>

      <Box className={`luxury-mobile-menu ${open ? "open" : ""}`} aria-hidden={!open}>
        <Box className="luxury-mobile-top"><img src={logo} alt="Makeup by Shreya" /><button onClick={close} aria-label="Close menu"><X size={24} strokeWidth={1.4} /></button></Box>
        <Box component="nav">
          <Link to="/" onClick={close}><span>01</span>Home</Link>
          {links.map((item, index) => <Link key={item.path} to={item.path} onClick={close}><span>0{index + 2}</span>{item.label}</Link>)}
        </Box>
        <Link to="/book-appointment" onClick={close} className="luxury-mobile-book">Reserve your date <ArrowUpRight size={18} /></Link>
        <p>Delhi · Available worldwide</p>
      </Box>
    </>
  );
};

export default Navbar;
