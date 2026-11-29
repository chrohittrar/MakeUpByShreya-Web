import { Link } from "react-router-dom";

import bridal_12 from "../assets/portfolio-optimized/bridal_12.jpg";
import prebridalrituals1 from "../assets/portfolio-optimized/prebridalrituals1.jpg";
import showcase_2 from "../assets/portfolio-optimized/showcase_2.jpg";
import prebridal_12 from "../assets/portfolio-optimized/prebridal_12.jpg";
import "./showcase.css";

const showcaseImages = [
  {
    image: bridal_12,
    title: "Soft Bridal Glam",
    category: "Bridal",
  },
  {
    image: prebridalrituals1,
    title: "Elegant Cocktail",
    category: "Cocktail",
  },
  {
    image: showcase_2,
    title: "Engagement Elegance",
    category: "Engagement",
  },
  {
    image: prebridal_12,
    title: "Haldi Glow",
    category: "Haldi",
  },
];

const Showcase = () => {
  return (
    <section
      id="showcase"
      className="home-section overflow-hidden bg-gradient-to-b from-white to-[#FBF6F2]"
    >
      <div>

        {/* HEADING */}
        <div className="text-center px-5 md:px-8 mb-8 md:mb-10">
          <p className="text-[11px] tracking-[0.35em] uppercase text-[#5D5D5D]/50 mb-4">
            A SNEAK PEEK
          </p>

          <h2 className="text-4xl sm:text-5xl md:text-7xl font-accent text-primaryColor tracking-tighter">
            SIGNATURE LOOKS
          </h2>
        </div>

        {/* RESPONSIVE HORIZONTAL GALLERY */}
        <div
          className="
            flex
            overflow-x-auto
            snap-x snap-mandatory
            scrollbar-hide
          "
        >
          {showcaseImages.map((item, index) => (
            <div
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
                src={item.image}
                alt={item.title}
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
              <div
                className="
                  absolute inset-0
                  bg-gradient-to-t
                  from-black/75
                  via-black/15
                  to-transparent
                "
              />

              {/* CONTENT */}
              <div className="absolute bottom-0 left-0 right-0 p-5 md:p-7 text-white">
                <p className="text-[10px] md:text-[11px] tracking-[0.3em] uppercase text-white/70 mb-2">
                  {item.category}
                </p>

              </div>
            </div>
          ))}
          <Link
            to="/portfolio"
            className="signature-explore w-[78vw] sm:w-[58vw] md:w-[38vw] lg:w-[28vw] xl:w-[22vw] h-[420px] sm:h-[490px] md:h-[560px] lg:h-[630px]"
          >
            <img src={bridal_12} alt="" loading="lazy" />
            <span>Explore more</span>
          </Link>
        </div>

      </div>
    </section>
  );
};

export default Showcase;
