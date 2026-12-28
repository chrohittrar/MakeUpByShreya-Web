import Box from "@mui/material/Box";
import { useState } from "react";
import { Check, MapPin, Video } from "lucide-react";
import { fallbackOnImageError, siteImageAlt, useSiteImages } from "../utils/use-site-images";
import "./classes.css";

const Classes = () => {
  const images = useSiteImages();
  const [mode, setMode] = useState<"online" | "offline">("offline");
  const [showDetails, setShowDetails] = useState(false);

  const learnItems = [
    "Step-by-step full face routine",
    "Two signature eye looks",
    "Skin prep & flawless base",
    "Product audit & recommendations",
    "Professional tips & corrections",
    "Personalized makeup guidance",
  ];

  const experienceItems = [
    {
      title: "Theory + Practice",
      text: "A balanced experience combining deep understanding with practical application.",
    },
    {
      title: "Live Guided Session",
      text: "Practice in real-time with personal guidance and corrections throughout.",
    },
    {
      title: "Dedicated Doubt Solving",
      text: "Every question matters — get one-on-one support during the class.",
    },
  ];

  const sessionDetails = [
    mode === "offline" ? "In-person lesson" : "Live interactive session",
    "One-to-one guidance",
    mode === "offline" ? "Hands-on learning" : "Flexible access",
  ];

  const classPrice = mode === "online" ? "1,999" : "10,000";

  return (
    <Box component="section" className="classes-page overflow-hidden bg-[#FCF8F5] font-sans text-[#2B1E14]">
      <Box className="bg-[#FCF8F5]">
        <Box className="mx-auto max-w-7xl px-6 pb-20 pt-28 sm:px-10 md:pb-28 lg:px-16 lg:pt-32">
          <Box className="class-hero grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
            <Box className="order-1 max-w-xl">
              <Box component="p" className="mb-8 flex items-center gap-3 text-[10px] uppercase tracking-[0.34em] text-[#867A74]">
                <Box component="span" className="h-px w-8 bg-[#C98963]" />
                With Shreya Singh
              </Box>

              <Box component="h1" className="font-accent text-5xl leading-[0.98] text-[#2B1E14] sm:text-6xl md:text-7xl">
                A little ritual <Box component="span" className="text-[#A56C52]">in self expression.</Box>
              </Box>

              <Box component="p" className="mt-8 max-w-lg text-[15px] leading-8 text-[#867A74] md:text-base">
                A private makeup lesson designed around your features, your style,
                and the routines you will genuinely love to return to.
              </Box>

              <Box className="class-format">
                <Box className="class-format-heading">
                  <Box component="p">Choose your class</Box>
                  <Box component="span">One-to-one lessons</Box>
                </Box>
                <Box className="class-format-options" aria-label="Choose your class format">
                  {(["offline", "online"] as const).map((option) => {
                    const isSelected = mode === option;
                    const isOffline = option === "offline";
                    const Icon = isOffline ? MapPin : Video;

                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setMode(option)}
                        className={`class-format-card${isSelected ? " is-selected" : ""}`}
                      >
                        <Box component="span" className="class-format-card-top">
                          <Icon size={19} strokeWidth={1.5} aria-hidden="true" />
                          <Box component="span" className="class-format-check" aria-hidden="true">{isSelected && <Check size={12} strokeWidth={2} />}</Box>
                        </Box>
                        <Box component="span" className="class-format-name">{isOffline ? "In person" : "Online"}</Box>
                        <Box component="span" className="class-format-description">{isOffline ? "Hands-on learning" : "Live interactive session"}</Box>
                        <Box component="span" className="class-format-price">₹{isOffline ? "10,000" : "1,999"}</Box>
                      </button>
                    );
                  })}
                </Box>
              </Box>

              <Box className="mt-8 grid gap-3 sm:grid-cols-3">
                {sessionDetails.map((detail) => (
                  <Box component="p"
                    key={detail}
                    className="border-l border-[#C98963] pl-3 text-sm leading-5 text-[#867A74]"
                  >
                    {detail}
                  </Box>
                ))}
              </Box>

            </Box>
                <Box className="class-portrait" style={{ aspectRatio: "1198 / 1800" }}>
                  <Box component="span" className="class-portrait-note">Personal · Practical · One-to-one</Box>
                  <img
                    src={images.classes}
                    onError={(event) => fallbackOnImageError(event, "classes")}
                    alt={siteImageAlt(images.classes, "classes", "One-on-one self-makeup class with Shreya Singh")}
                    loading="lazy"
                    className="inset-0 h-full w-full object-cover object-center"
                    style={{ position: "absolute" }}
                  />
                </Box>
          </Box>
        </Box>
      </Box>

      <Box className="bg-[#F3ECE7]">
        <Box className="mx-auto max-w-3xl px-6 py-14 text-center sm:px-10 md:py-16">
          <Box component="p" className="text-[10px] uppercase tracking-[0.34em] text-[#867A74]">
            Thinking of joining?
          </Box>
          <Box component="h2" className="mt-4 font-accent text-3xl leading-tight text-[#2B1E14] sm:text-4xl">
            See exactly what your private class includes.
          </Box>
          <Box component="p" className="mx-auto mt-4 max-w-lg text-sm leading-6 text-[#867A74]">
            Explore the techniques, guidance, and support that make the session
            personal to you.
          </Box>
          <button
            type="button"
            aria-expanded={showDetails}
            aria-controls="class-details"
            onClick={() => setShowDetails((current) => !current)}
            className="mt-7 inline-flex items-center gap-3 border border-[#C98963] px-6 py-3 text-sm font-medium text-[#2B1E14] transition duration-300 hover:bg-[#C98963] hover:text-[#FCF8F5]"
          >
            {showDetails ? "Hide class details" : "Show class details"}
            <svg
              className={`h-4 w-4 transition-transform duration-300 ${showDetails ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </Box>
      </Box>

      <Box id="class-details" className="bg-[#FCF8F5]" hidden={!showDetails}>
          <Box className="mx-auto max-w-7xl px-6 py-20 sm:px-10 md:py-24 lg:px-16">
            <Box className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-24">
              <Box>
                <Box component="p" className="mb-5 text-[10px] uppercase tracking-[0.34em] text-[#867A74]">
                  The class edit
                </Box>
                <Box component="h2" className="max-w-sm font-accent text-4xl leading-[0.95] tracking-tight text-[#2B1E14] sm:text-5xl">
                  The techniques that make a difference.
                </Box>
              </Box>

              <Box className="grid gap-x-12 border-t border-[#8C8478]/35 sm:grid-cols-2">
                {learnItems.map((item, index) => (
                  <Box
                    key={item}
                    className="flex gap-5 border-b border-[#8C8478]/35 py-5"
                  >
                    <Box component="span" className="pt-0.5 font-accent text-lg text-[#C98963]">
                      0{index + 1}.
                    </Box>
                    <Box component="p" className="max-w-[220px] text-sm leading-6 text-[#867A74]">
                      {item}
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>

          <Box className="bg-[#F3ECE7]">
            <Box className="mx-auto max-w-7xl px-6 py-20 sm:px-10 md:py-28 lg:px-16">
              <Box className="grid gap-14 lg:grid-cols-[0.7fr_1.3fr] lg:gap-24">
                <Box className="lg:pt-3">
                  <Box component="p" className="mb-5 text-[10px] uppercase tracking-[0.34em] text-[#867A74]">
                    A considered experience
                  </Box>
                  <Box component="h2" className="max-w-sm font-accent text-4xl leading-[0.95] tracking-tight text-[#2B1E14] sm:text-5xl">
                  Learn slowly, wear it beautifully.
                </Box>
                </Box>

                <Box className="divide-y divide-[#8C8478]/35 border-y border-[#8C8478]/35">
                  {experienceItems.map((item, index) => (
                    <Box component="article"
                      key={item.title}
                      className="grid gap-3 py-7 sm:grid-cols-[64px_1fr_1.25fr] sm:gap-6"
                    >
                      <Box component="span" className="font-accent text-2xl text-[#C98963]">
                        0{index + 1}.
                      </Box>
                      <Box component="h3" className="font-accent text-2xl leading-tight text-[#2B1E14]">
                        {item.title}
                      </Box>
                      <Box component="p" className="max-w-sm text-sm leading-6 text-[#867A74]">
                        {item.text}
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Box>
            </Box>
          </Box>
      </Box>

      <Box className="bg-[#F0DED2] px-6 py-20 text-[#2B1E14] sm:px-10 md:py-24 lg:px-16">
        <Box className="mx-auto grid max-w-5xl items-end gap-12 lg:grid-cols-[1fr_auto] lg:gap-24">
          <Box>
            <Box component="p" className="mb-5 text-[10px] uppercase tracking-[0.34em] text-[#867A74]">
              Your private session
            </Box>
            <Box component="h2" className="font-accent text-4xl leading-none sm:text-5xl">
              Ready to make it yours?
            </Box>
            <Box component="p" className="mt-5 max-w-md text-sm leading-7 text-[#867A74]">
              A personalized one-on-one experience, made to leave you feeling
              confident in every brushstroke.
            </Box>
            {mode === "online" && (
              <Box component="p" className="mt-5 max-w-md border-l border-[#8C8478] pl-4 text-xs leading-5 text-[#867A74]">
                Your meeting link and a simple pre-class checklist will be
                shared via WhatsApp or email after registration.
              </Box>
            )}
          </Box>

          <Box className="lg:text-right">
            <Box component="p" className="text-[10px] uppercase tracking-[0.3em] text-[#867A74]">
              {mode === "online" ? "Live online" : "In-person lesson"}
            </Box>
            <Box component="p" className="mt-2 font-accent text-5xl tracking-tight sm:text-6xl">₹{classPrice}</Box>
            <Box component="p" className="mt-2 text-xs text-[#867A74]">All-inclusive private lesson</Box>
            <button
              type="button"
              className="group mt-7 inline-flex items-center gap-3 bg-[#2B1E14] px-7 py-3.5 text-sm font-medium text-[#FCF8F5] transition duration-300 hover:bg-[#C98963]"
              onClick={() =>
                window.open(
                  "https://wa.me/917247874192?text=" +
                    encodeURIComponent(
                      `Hi, I want to enroll for your self makeup class in ${mode} mode`,
                    ),
                  "_blank",
                )
              }
            >
              Book your slot
              <svg
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M7 7h10v10" />
              </svg>
            </button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Classes;
