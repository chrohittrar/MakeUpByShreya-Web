import Box from "@mui/material/Box";
const RateList = () => {
  const pdfUrl = `${import.meta.env.BASE_URL}MakeUp-By-Shreya-Packages.pdf`;

  return (
    <Box component="section"
      className="home-section home-rate-section bg-[#FBF6F2] px-5 text-primaryColor md:px-8"
      aria-labelledby="rate-list-title"
    >
      <Box className="mx-auto max-w-7xl border-y border-primaryColor/20 py-10 md:py-14">
        <Box className="grid gap-6 md:grid-cols-[1fr_0.85fr] md:items-center md:gap-10 lg:gap-24">
          <Box>
            <p className="text-[10px] uppercase tracking-[0.35em] text-primaryColor/55 sm:text-[11px]">
              Services &amp; Investment
            </p>
            <h2 id="rate-list-title" className="mt-3 max-w-2xl font-accent text-4xl leading-[1.05] tracking-tight sm:text-5xl md:text-7xl">
              Find the look that <em className="font-normal text-[#A27470]">feels like you.</em>
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-[#685760] sm:text-base">
              Explore bridal, pre-bridal and occasion makeup packages, with
              complete pricing and service details in one guide.
            </p>
          </Box>

          <Box className="bg-[#F1E5DE] p-5 sm:p-7 md:p-8">
            <Box className="flex items-start justify-between gap-4 border-b border-primaryColor/20 pb-4">
              <Box>
                <p className="text-[10px] uppercase tracking-[0.3em] text-primaryColor/55">
                  The complete guide
                </p>
                <h3 className="mt-3 font-accent text-2xl sm:text-3xl">
                  Rate List &amp; Packages
                </h3>
              </Box>
              <span className="border border-primaryColor/25 px-3 py-2 text-[10px] tracking-[0.18em] text-primaryColor/70">
                PDF
              </span>
            </Box>
            <Box className="flex flex-wrap gap-x-5 gap-y-2 py-4 text-[10px] uppercase tracking-[0.18em] text-primaryColor/65 sm:text-[11px]">
              <span>Bridal</span>
              <span>Pre-bridal</span>
              <span>Occasion</span>
            </Box>
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center bg-primaryColor px-7 py-3 text-xs font-medium uppercase tracking-[0.16em] text-white transition-colors duration-300 hover:bg-[#604159] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primaryColor"
            >
              View &amp; Download
            </a>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default RateList;
