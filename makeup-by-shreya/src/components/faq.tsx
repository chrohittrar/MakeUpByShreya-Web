import Box from "@mui/material/Box";
import { useState } from "react";

const faqs = [
  {
    question: "How far in advance should I book my makeup?",
    answer:
      "I recommend booking at least 2–3 months in advance, especially during wedding and festive seasons, to ensure availability.",
  },
  {
    question: "Do you offer bridal trials?",
    answer:
      "Yes, bridal trials are available upon request. This helps us finalize the look and products best suited to your skin and occasion.",
  },
  {
    question: "Which makeup brands do you use?",
    answer:
      "I use a curated selection of luxury and professional brands that are skin-safe, long-lasting, and camera-friendly.",
  },
  {
    question: "Do you travel for outstation bookings?",
    answer:
      "Yes, I do travel for destination weddings and events. Travel and stay arrangements are to be covered by the client.",
  },
  {
    question: "How long does a makeup session take?",
    answer:
      "A typical makeup session takes around 60–90 minutes, depending on the look and occasion.",
  },
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <Box component="section"
      id="faq"
      className="
        home-section relative
        bg-[#FBF6F2]
        overflow-hidden
      "
    >
      {/* SOFT BACKGROUND GLOW */}
      <Box
        className="
          absolute
          top-20 left-1/2
          -translate-x-1/2

          w-[500px]
          h-[500px]

          rounded-full
          bg-primaryColor/5

          blur-3xl
        "
      />

      <Box className="relative max-w-5xl mx-auto px-6">
        {/* HEADING */}
        <Box className="text-center mb-8 md:mb-10">
          <p className="text-[11px] tracking-[0.35em] uppercase text-gray-400 mb-4">
            NEED HELP?
          </p>

          <h2
            className="
              text-4xl
              sm:text-5xl
              md:text-7xl
uppercase
              font-accent
              text-primaryColor

              tracking-tight

              
            "
          >
            Frequently Asked
          </h2>
        </Box>

        {/* FAQ ITEMS */}
        <Box className="faq-items grid gap-3 md:grid-cols-2 md:items-start">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <Box
                key={index}
                className="
                  group

                  bg-white/70
                  backdrop-blur-xl

                  border border-white/40

                  shadow-[0_10px_40px_rgba(0,0,0,0.04)]

                  overflow-hidden

                  transition-all duration-500

                  hover:shadow-[0_20px_50px_rgba(115,74,113,0.08)]
                "
              >
                {/* BUTTON */}
                <button
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="
                    w-full

                    flex items-center justify-between

                    gap-5

                    px-5 md:px-6
                    py-4

                    text-left
                  "
                >
                  {/* LEFT */}
                  <Box className="flex items-start gap-5">
                    {/* NUMBER */}
                    <span
                      className="
                        text-xs
                        tracking-[0.2em]

                        text-primaryColor/60

                        mt-1
                      "
                    >
                      0{index + 1}
                    </span>

                    {/* QUESTION */}
                    <span
                      className="
                        text-base
                        md:text-xl

                        text-brandGray

                        font-medium

                        leading-relaxed

                        group-hover:text-primaryColor

                        transition
                      "
                    >
                      {faq.question}
                    </span>
                  </Box>

                  {/* ICON */}
                  <Box
                    className={`
                      relative

                      w-8 h-8 flex-shrink-0

                      flex items-center justify-center



                      transition-all duration-500

                      ${
                        isOpen
                          ? "rotate-45 text-primaryColor"
                          : "text-primaryColor"
                      }
                    `}
                  >
                    <span className="text-xl leading-none">+</span>
                  </Box>
                </button>

                {/* ANSWER */}
                <Box
                  className={`
                    grid transition-all duration-500 ease-in-out
                    ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }
                  `}
                >
                  <Box className="overflow-hidden">
                    <Box className="px-5 md:px-6 pb-5">
                      <p
                        className="
                          text-gray-600

                          leading-relaxed

                          text-sm md:text-base
                        "
                      >
                        {faq.answer}
                      </p>
                    </Box>
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
};

export default FAQ;
