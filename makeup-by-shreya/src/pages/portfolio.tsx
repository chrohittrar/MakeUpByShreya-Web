import Box from "@mui/material/Box";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { listPortfolioPhotos, type PortfolioPhoto } from "../utils/portfolio-photos";
import { isSupabaseConfigured } from "../utils/supabase";
import "./portfolio.css";

type Category = "All" | "Bridal" | "Pre-Bridal";

const categories: Category[] = ["All", "Bridal", "Pre-Bridal"];

const Portfolio = () => {
  const [activeCategory, setActiveCategory] = useState<Category>("Bridal");
  const [uploadedPhotos, setUploadedPhotos] = useState<PortfolioPhoto[]>([]);
  const [photoStatus, setPhotoStatus] = useState<"loading" | "ready" | "error">(
    isSupabaseConfigured ? "loading" : "error",
  );
  const [selectedLook, setSelectedLook] = useState<{ image: string; label: string } | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const isLightboxOpen = selectedLook !== null;

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;
    listPortfolioPhotos()
      .then((photos) => {
        if (!cancelled) {
          setUploadedPhotos(photos);
          setPhotoStatus("ready");
        }
      })
      .catch(() => {
        if (!cancelled) setPhotoStatus("error");
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!isLightboxOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedLook(null);
      if (event.key === "Tab") {
        const controls = document.querySelectorAll<HTMLButtonElement>(".portfolio-lightbox button:not(:disabled)");
        if (!controls.length) return;
        if (event.shiftKey && document.activeElement === controls[0]) {
          event.preventDefault();
          controls[controls.length - 1].focus();
        } else if (!event.shiftKey && document.activeElement === controls[controls.length - 1]) {
          event.preventDefault();
          controls[0].focus();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      openerRef.current?.focus();
    };
  }, [isLightboxOpen]);

  const portfolioItems = useMemo<{ image: string; category: Category | "Other" }[]>(
    () => uploadedPhotos.map((photo) => ({ image: photo.url, category: photo.category })),
    [uploadedPhotos],
  );

  const filteredItems = useMemo(
    () => activeCategory === "All"
      ? portfolioItems
      : portfolioItems.filter((item) => item.category === activeCategory),
    [activeCategory, portfolioItems],
  );

  const selectedIndex = filteredItems.findIndex((item) => item.image === selectedLook?.image);
  const showLook = (index: number) => {
    const item = filteredItems[index];
    if (!item) return;
    const label = item.category === "Other" ? "Makeup" : item.category;
    setZoomed(false);
    setSelectedLook({ image: item.image, label: `${label} look ${index + 1}` });
  };

  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleArrow = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" && selectedIndex > 0) showLook(selectedIndex - 1);
      if (event.key === "ArrowRight" && selectedIndex < filteredItems.length - 1) showLook(selectedIndex + 1);
    };
    document.addEventListener("keydown", handleArrow);
    return () => document.removeEventListener("keydown", handleArrow);
  });

  return (
    <Box component="section" id="portfolio" className="portfolio-page">
      <Box className="portfolio-shell">
        <Box component="header" className="portfolio-intro">
          <Box>
            <Box component="p" className="portfolio-eyebrow">A collection of moments</Box>
            <Box component="h1">Beauty, <em>your way.</em></Box>
          </Box>
          <Box className="portfolio-intro-copy">
            {/* <Box component="p">From wedding day glow to celebrations along the way, explore looks created to feel unmistakably you.</Box> */}
            <a href="https://www.instagram.com/artistryby__shreya" target="_blank" rel="noopener noreferrer">
              More on Instagram
            </a>
          </Box>
        </Box>

        <Box className="portfolio-toolbar">
          <Box className="portfolio-toolbar-heading">
            <Box component="p" className="portfolio-eyebrow">The portfolio</Box>
            {photoStatus === "ready" && <Box component="span">{filteredItems.length} {filteredItems.length === 1 ? "look" : "looks"}</Box>}
          </Box>
          <Box className="portfolio-filters" aria-label="Filter portfolio by category">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={activeCategory === category ? "is-active" : ""}
                onClick={() => setActiveCategory(category)}
                aria-pressed={activeCategory === category}
              >
                {category}
              </button>
            ))}
          </Box>
        </Box>

        {photoStatus === "loading" && <Box component="p" className="portfolio-status" role="status">Loading the latest looks…</Box>}
        {photoStatus === "error" && <Box component="p" className="portfolio-status" role="status">Looks could not be loaded. Please try again later.</Box>}
        {photoStatus === "ready" && filteredItems.length === 0 && <Box component="p" className="portfolio-status" role="status">There are no looks in this category yet.</Box>}
        <Box className="portfolio-gallery">
          {filteredItems.map((item, index) => {
            const label = item.category === "Other" ? "Makeup" : item.category;
            return (
              <Box component="article" className="portfolio-card" key={item.image}>
                <Box className="portfolio-card-image">
                  <button
                    className="portfolio-open-look"
                    type="button"
                    aria-label={`View ${label} look ${index + 1} larger`}
                    onClick={(event) => {
                      openerRef.current = event.currentTarget;
                      setZoomed(false);
                      setSelectedLook({ image: item.image, label: `${label} look ${index + 1}` });
                    }}
                  >
                    <img src={item.image} alt={`${label} look ${index + 1}`} loading="lazy" />
                  </button>
                </Box>
                <Box className="portfolio-card-caption">
                  <Box component="span">{label}</Box>
                  <Box component="span">{String(index + 1).padStart(2, "0")}</Box>
                </Box>
              </Box>
            );
          })}
        </Box>

        <Box className="portfolio-endnote">
          <Box component="p" className="portfolio-eyebrow">Your look, your story</Box>
          <Box component="h2">Let’s create something beautiful.</Box>
          <a href="/book-appointment">Enquire about your look</a>
        </Box>
      </Box>
      {selectedLook && createPortal(
        <Box className="portfolio-lightbox" role="dialog" aria-modal="true" aria-label={selectedLook.label}>
          <Box className="portfolio-lightbox-controls">
            <button ref={closeButtonRef} type="button" aria-label="Close image" onClick={() => setSelectedLook(null)}><X size={22} /></button>
            <button type="button" aria-label={zoomed ? "Zoom out" : "Zoom in"} aria-pressed={zoomed} onClick={() => setZoomed((value) => !value)}>
              {zoomed ? <ZoomOut size={22} /> : <ZoomIn size={22} />}
            </button>
          </Box>
          <Box className={`portfolio-lightbox-image${zoomed ? " is-zoomed" : ""}`} onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedLook(null);
          }}>
            <img src={selectedLook.image} alt={selectedLook.label} />
          </Box>
          <Box className="portfolio-lightbox-navigation">
            <button type="button" aria-label="Previous look" disabled={selectedIndex <= 0} onClick={() => showLook(selectedIndex - 1)}><ChevronLeft size={22} /></button>
            <Box component="span">{selectedIndex + 1} / {filteredItems.length}</Box>
            <button type="button" aria-label="Next look" disabled={selectedIndex >= filteredItems.length - 1} onClick={() => showLook(selectedIndex + 1)}><ChevronRight size={22} /></button>
          </Box>
        </Box>,
        document.body,
      )}
    </Box>
  );
};

export default Portfolio;
