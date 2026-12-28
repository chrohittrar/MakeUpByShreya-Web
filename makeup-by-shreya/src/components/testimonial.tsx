import Box from "@mui/material/Box";
import { useRef, useState } from "react";

const testimonials = [
  {
    id: 1,
    name: "Ayushi",
    occasion: "Engagement Makeup",
    message:
      "It was amazing Shreya. I loved the look and everyone around me loved it too. You are extremely talented and sweet. Keep shining!",
  },
  {
    id: 2,
    name: "Anjali",
    occasion: "Party Glam",
    message:
      "The makeup was beautiful—subtle, polished and never cakey. Thank you for not letting me down. For my engagement, bridal makeup or any future look, I will contact you only.",
  },
  {
    id: 3,
    name: "Rakhi",
    occasion: "Party Glam",
    message:
      "You made me feel so comfortable, and the look turned out exactly how I wanted. It stayed fresh for hours and I received so many compliments. I cannot wait to book with you again!",
  },
];

const Testimonials = () => {
  const [current, setCurrent] = useState(0);
  const sliderRef = useRef<HTMLDivElement>(null);

  const updateCurrentSlide = () => {
    const slider = sliderRef.current;
    if (!slider) return;

    const sliderLeft = slider.getBoundingClientRect().left;
    const slides = Array.from(slider.children) as HTMLElement[];
    const closest = slides.reduce((best, slide, index) =>
      Math.abs(slide.getBoundingClientRect().left - sliderLeft) <
      Math.abs(slides[best].getBoundingClientRect().left - sliderLeft)
        ? index
        : best, 0);
    setCurrent(closest);
  };

  const goToSlide = (index: number) => {
    const slider = sliderRef.current;
    const slide = slider?.children[index] as HTMLElement | undefined;
    if (!slider || !slide) return;
    slider.scrollTo({
      left: slider.scrollLeft + slide.getBoundingClientRect().left - slider.getBoundingClientRect().left,
      behavior: "smooth",
    });
  };

  return (
    <Box component="section" id="testimonials" className="home-section relative overflow-hidden bg-[#F4EBE5]">
      <Box className="mx-auto max-w-[1400px] px-6 md:px-12 lg:px-16">
        <Box className="mb-7 text-center md:mb-9">
          <p className="text-[10px] uppercase tracking-[0.3em] text-primaryColor/55">Love Notes</p>
          <h2 className="mt-3 font-accent text-4xl tracking-tight text-primaryColor sm:text-5xl md:text-6xl">
            WORDS FROM MY CLIENTS
          </h2>
        </Box>

        <Box
          ref={sliderRef}
          onScroll={updateCurrentSlide}
          className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto md:grid md:grid-cols-3 md:gap-4 md:overflow-visible"
          aria-label="Client testimonials"
          tabIndex={0}
        >
          {testimonials.map((testimonial) => (
            <Box component="article"
              key={testimonial.id}
              className="flex w-[88%] flex-none snap-start flex-col border border-primaryColor/10 bg-[#FFFCFA] p-6 sm:w-[70%] md:w-auto md:p-7"
            >
              <Box className="flex items-center justify-between">
                <span aria-hidden="true" className="font-accent text-5xl leading-[0.7] text-primaryColor/35">“</span>
                <span className="text-xs tracking-[0.15em] text-[#B68B72]" aria-label="5 out of 5 stars">★★★★★</span>
              </Box>
              <p className="my-6 flex-1 font-accent text-xl leading-[1.45] text-[#3D2C38] lg:text-[1.4rem]">
                {testimonial.message}
              </p>
              <Box className="border-t border-primaryColor/10 pt-4">
                <h3 className="font-accent text-xl text-primaryColor">{testimonial.name}</h3>
                <p className="mt-1 text-[9px] uppercase tracking-[0.2em] text-[#6E5C68]/70">{testimonial.occasion}</p>
              </Box>
            </Box>
          ))}
        </Box>

        <Box className="mt-5 flex items-center justify-center gap-2 md:hidden" aria-label="Choose a testimonial">
          {testimonials.map((testimonial, index) => (
            <button
              key={testimonial.id}
              type="button"
              onClick={() => goToSlide(index)}
              aria-label={`Show ${testimonial.name}'s testimonial`}
              aria-current={current === index ? "true" : undefined}
              className="flex h-8 w-8 items-center justify-center"
            >
              <span className={`h-1.5 w-1.5 rounded-full transition-colors ${current === index ? "bg-primaryColor" : "bg-primaryColor/25"}`} />
            </button>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default Testimonials;
