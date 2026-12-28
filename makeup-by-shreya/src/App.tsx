import { lazy, Suspense, useEffect, useState } from "react";
import Box from "@mui/material/Box";
import { Outlet, Route, Routes, useLocation } from "react-router-dom";

import AboutMe from "./pages/about-me";
import BookAppointment from "./pages/book-appointment";
import Classes from "./pages/classes";
import Contact from "./pages/contact";
import Footer from "./components/footer";
import Home from "./pages/home";
import Loader from "./components/loader";
import Navbar from "./components/navbar";
import Portfolio from "./pages/portfolio";
import PrivacyPolicy from "./pages/privacy-policy";
import ScrollToTop from "./components/scroll-to-top";
import TermsOfUse from "./pages/terms-of-use";
import ClientPortal from "./pages/client-portal";
import Services from "./pages/services";
import OwnerGate from "./components/OwnerGate";

const InvoiceGenerator = lazy(() => import("./pages/invoice-generator"));
const QuotationGenerator = lazy(() => import("./pages/quotation-generator"));
const BookingConfirmation = lazy(() => import("./pages/booking-confirmation"));
const Admin = lazy(() => import("./pages/admin"));
const FutureAppointments = lazy(() => import("./pages/future-appointments"));
const PhotoManager = lazy(() => import("./pages/photo-manager"));

import { initGA, pageView } from "./utils/analytics";

const App = () => {
  const [loading, setLoading] = useState<"visible" | "exiting" | "hidden">("visible");
  const location = useLocation();
  const isInvoiceStudio = ["/invoice-generator", "/quotation-generator", "/booking-confirmation", "/future-appointments", "/photo-manager", "/admin-services"].includes(location.pathname);

  // Loader
  useEffect(() => {
    const exitTimer = setTimeout(() => setLoading("exiting"), 1150);
    const timer = setTimeout(() => setLoading("hidden"), 1500);
    return () => { clearTimeout(exitTimer); clearTimeout(timer); };
  }, []);

  // Initialize Google Analytics once
  useEffect(() => {
    initGA();
  }, []);

  // Track page changes
  useEffect(() => {
    if (!isInvoiceStudio) pageView(location.pathname);
  }, [isInvoiceStudio, location.pathname]);

  return (
    <>
    <Box className={isInvoiceStudio ? "flex flex-col min-h-screen" : "luxury-site flex flex-col min-h-screen"}>
      <ScrollToTop />

      {!isInvoiceStudio && <Navbar />}

      <Box component="main" className="flex-grow">
        <Suspense fallback={<Loader />}><Routes>
          <Route path="/" element={<Home />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/about" element={<AboutMe />} />
          <Route path="/book-appointment" element={<BookAppointment />} />
          <Route path="/classes" element={<Classes />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-of-use" element={<TermsOfUse />} />
          <Route path="/my-booking" element={<ClientPortal />} />
          <Route path="/services/:service" element={<Services />} />
          <Route element={<OwnerGate><Outlet /></OwnerGate>}>
            <Route path="/admin-services" element={<Admin />} />
            <Route path="/invoice-generator" element={<InvoiceGenerator />} />
            <Route path="/quotation-generator" element={<QuotationGenerator />} />
            <Route path="/booking-confirmation" element={<BookingConfirmation />} />
            <Route path="/future-appointments" element={<FutureAppointments />} />
            <Route path="/photo-manager" element={<PhotoManager />} />
          </Route>
        </Routes></Suspense>
      </Box>

      {!isInvoiceStudio && <Footer />}
    </Box>
    {loading !== "hidden" && <Loader exiting={loading === "exiting"} />}
    </>
  );
};

export default App;
