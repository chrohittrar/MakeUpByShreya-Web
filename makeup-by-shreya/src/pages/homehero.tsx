import Box from "@mui/material/Box";
import { ArrowDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { fallbackOnImageError, siteImageAlt, useSiteImages } from "../utils/use-site-images";

const HomeHero = () => {
  const navigate = useNavigate();
  const images = useSiteImages();
  return (
    <Box component="section" id="home" className="editorial-hero">
      <img
        src={images["home-hero"]}
        onError={(event) => fallbackOnImageError(event, "home-hero")}
        alt={siteImageAlt(images["home-hero"], "home-hero", "Luxury bridal makeup by Shreya")}
        fetchPriority="high"
        className="editorial-hero-image"
      />
      <Box className="editorial-hero-shade" />
      <Box className="editorial-hero-content">
        <p className="eyebrow light">
          Makeup artist · New Delhi
        </p>
        <h1>
          <span>Beauty,</span>
          <em>considered.</em>
        </h1>
        <Box className="editorial-hero-actions">
          {/* <button
            onClick={() => navigate("/book-appointment")}
            className="button-light"
          >
            Reserve your date <ArrowUpRight size={16} />
          </button> */}
          <button
            onClick={() => navigate("/portfolio")}
            className="button-ghost-light"
          >
            View the work
          </button>
        </Box>
      </Box>
      <Box className="editorial-hero-index" aria-hidden="true">
        <span>01</span>
        <i />
        <span>04</span>
      </Box>
      <a
        href="#showcase"
        className="editorial-scroll"
        aria-label="Scroll to signature looks"
      >
        Explore <ArrowDown size={15} />
      </a>
    </Box>
  );
};

export default HomeHero;
