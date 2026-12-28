import Box from "@mui/material/Box";
import { Link } from "react-router-dom";

import { fallbackOnImageError, siteImageAlt, useSiteImages } from "../utils/use-site-images";
import "./showcase.css";

const showcaseImages = [
  {
    slot: "showcase-1" as const,
    title: "Soft Bridal Glam",
    category: "Bridal",
  },
  {
    slot: "showcase-2" as const,
    title: "Elegant Cocktail",
    category: "Cocktail",
  },
  {
    slot: "showcase-3" as const,
    title: "Engagement Elegance",
    category: "Engagement",
  },
  {
    slot: "showcase-4" as const,
    title: "Haldi Glow",
    category: "Haldi",
  },
];

const Showcase = () => {
  const images = useSiteImages();
  return (
    <Box component="section"
      id="showcase"
      className="home-section overflow-hidden bg-gradient-to-b from-white to-[#FBF6F2]"
    >
      <Box>

        {/* HEADING */}
        <Box className="text-center px-5 md:px-8 mb-8 md:mb-10">
          <p className="text-[11px] tracking-[0.35em] uppercase text-[#5D5D5D]/50 mb-4">
            A SNEAK PEEK
          </p>

          <h2 className="text-4xl sm:text-5xl md:text-7xl font-accent text-primaryColor tracking-tighter">
            SIGNATURE LOOKS
          </h2>
        </Box>

        {/* RESPONSIVE HORIZONTAL GALLERY */}
        <Box
          className="
            flex
            overflow-x-auto
            snap-x snap-mandatory
            scrollbar-hide
          "
        >
          {showcaseImages.map((item, index) => (
            <Box
              key={index}
              className="
                group
                relative
                flex-shrink-0
                snap-center
                overflow-hidden
                bg-white
                w-[78vw]
                sm:w-[58vw]
                md:w-[38vw]
                lg:w-[28vw]
                xl:w-[22vw]

                h-[420px]
                sm:h-[490px]
                md:h-[560px]
                lg:h-[630px]
              "
            >
              {/* IMAGE */}
              <img
                src={images[item.slot]}
                onError={(event) => fallbackOnImageError(event, item.slot)}
                alt={siteImageAlt(images[item.slot], item.slot, item.title)}
                loading="lazy"
                className={`
                  w-full h-full
                  object-cover
                  transition-transform duration-700
                  group-hover:scale-[1.06]
                  ${index === 0 ? "object-top" : ""}
                `}
              />

              {/* CINEMATIC OVERLAY */}
              <Box
                className="
                  absolute inset-0
                  bg-gradient-to-t
                  from-black/75
                  via-black/15
                  to-transparent
                "
              />

              {/* CONTENT */}
              <Box className="absolute bottom-0 left-0 right-0 p-5 md:p-7 text-white">
                <p className="text-[10px] md:text-[11px] tracking-[0.3em] uppercase text-white/70 mb-2">
                  {item.category}
                </p>

              </Box>
            </Box>
          ))}
          <Link
            to="/portfolio"
            className="signature-explore w-[78vw] sm:w-[58vw] md:w-[38vw] lg:w-[28vw] xl:w-[22vw] h-[420px] sm:h-[490px] md:h-[560px] lg:h-[630px]"
          >
            <img src={images["showcase-1"]} onError={(event) => fallbackOnImageError(event, "showcase-1")} alt="" loading="lazy" />
            <span>Explore more</span>
          </Link>
        </Box>

      </Box>
    </Box>
  );
};

export default Showcase;
