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
    <section id="portfolio" className="portfolio-page">
      <div className="portfolio-shell">
        <header className="portfolio-intro">
          <div>
            <p className="portfolio-eyebrow">A collection of moments</p>
            <h1>Beauty, <em>your way.</em></h1>
          </div>
          <div className="portfolio-intro-copy">
            {/* <p>From wedding day glow to celebrations along the way, explore looks created to feel unmistakably you.</p> */}
            <a href="https://www.instagram.com/artistryby__shreya" target="_blank" rel="noopener noreferrer">
              More on Instagram
            </a>
          </div>
        </header>

        <div className="portfolio-toolbar">
          <div className="portfolio-toolbar-heading">
            <p className="portfolio-eyebrow">The portfolio</p>
            {photoStatus === "ready" && <span>{filteredItems.length} {filteredItems.length === 1 ? "look" : "looks"}</span>}
          </div>
          <div className="portfolio-filters" aria-label="Filter portfolio by category">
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
          </div>
        </div>

        {photoStatus === "loading" && <p className="portfolio-status" role="status">Loading the latest looks…</p>}
        {photoStatus === "error" && <p className="portfolio-status" role="status">Looks could not be loaded. Please try again later.</p>}
        {photoStatus === "ready" && filteredItems.length === 0 && <p className="portfolio-status" role="status">There are no looks in this category yet.</p>}
        <div className="portfolio-gallery">
          {filteredItems.map((item, index) => {
            const label = item.category === "Other" ? "Makeup" : item.category;
            return (
              <article className="portfolio-card" key={item.image}>
                <div className="portfolio-card-image">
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
                </div>
                <div className="portfolio-card-caption">
                  <span>{label}</span>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                </div>
              </article>
            );
          })}
        </div>

        <div className="portfolio-endnote">
          <p className="portfolio-eyebrow">Your look, your story</p>
          <h2>Let’s create something beautiful.</h2>
          <a href="/book-appointment">Enquire about your look</a>
        </div>
      </div>
      {selectedLook && createPortal(
        <div className="portfolio-lightbox" role="dialog" aria-modal="true" aria-label={selectedLook.label}>
          <div className="portfolio-lightbox-controls">
            <button ref={closeButtonRef} type="button" aria-label="Close image" onClick={() => setSelectedLook(null)}><X size={22} /></button>
            <button type="button" aria-label={zoomed ? "Zoom out" : "Zoom in"} aria-pressed={zoomed} onClick={() => setZoomed((value) => !value)}>
              {zoomed ? <ZoomOut size={22} /> : <ZoomIn size={22} />}
            </button>
          </div>
          <div className={`portfolio-lightbox-image${zoomed ? " is-zoomed" : ""}`} onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedLook(null);
          }}>
            <img src={selectedLook.image} alt={selectedLook.label} />
          </div>
          <div className="portfolio-lightbox-navigation">
            <button type="button" aria-label="Previous look" disabled={selectedIndex <= 0} onClick={() => showLook(selectedIndex - 1)}><ChevronLeft size={22} /></button>
            <span>{selectedIndex + 1} / {filteredItems.length}</span>
            <button type="button" aria-label="Next look" disabled={selectedIndex >= filteredItems.length - 1} onClick={() => showLook(selectedIndex + 1)}><ChevronRight size={22} /></button>
          </div>
        </div>,
        document.body,
      )}
    </section>
  );
};

export default Portfolio;
