import Box from "@mui/material/Box";
// src/pages/terms-of-use.tsx

const TermsOfUse = () => {
  return (
    <Box component="section" className="bg-[#FBF6F2] py-28 md:py-36">
      <Box className="max-w-4xl mx-auto px-6">
        
        {/* HEADING */}
        <Box className="text-center mb-20">
          <Box component="p" className="text-xs tracking-[0.35em] uppercase text-gray-400 mb-4">
            LEGAL
          </Box>

          <Box component="h1" className="text-4xl sm:text-5xl md:text-7xl font-accent text-primaryColor tracking-tight mb-5">
            Terms of Use
          </Box>

          <Box component="p" className="text-gray-500">
            Last updated — August 2026
          </Box>
        </Box>

        {/* CONTENT */}
        <Box
          className="
            bg-white/70
            backdrop-blur-xl

            border border-white/40

            shadow-[0_10px_40px_rgba(0,0,0,0.04)]

            p-8 md:p-12

            space-y-12
          "
        >
          {/* SECTION */}
          <Box>
            <Box component="h2" className="text-2xl font-accent text-primaryColor mb-4">
              Acceptance of Terms
            </Box>

            <Box component="p" className="text-gray-600 leading-relaxed">
              By using this website or booking services through
              Makeup by Shreya, you agree to comply with these
              Terms of Use.
            </Box>
          </Box>

          {/* SECTION */}
          <Box>
            <Box component="h2" className="text-2xl font-accent text-primaryColor mb-4">
              Booking Policy
            </Box>

            <Box className="space-y-3 text-gray-600 leading-relaxed">
              <Box component="ul" className="space-y-2 pl-5">
                <Box component="li">
                  • Appointments are subject to availability.
                </Box>

                <Box component="li">
                  • Advance booking is recommended for bridal
                  and festive dates.
                </Box>

                <Box component="li">
                  • Booking confirmations may require advance payment.
                </Box>
              </Box>
            </Box>
          </Box>

          {/* SECTION */}
          <Box>
            <Box component="h2" className="text-2xl font-accent text-primaryColor mb-4">
              Cancellation & Rescheduling
            </Box>

            <Box className="space-y-3 text-gray-600 leading-relaxed">
              <Box component="ul" className="space-y-2 pl-5">
                <Box component="li">
                  • Cancellations should be communicated in advance.
                </Box>

                <Box component="li">
                  • Last-minute cancellations may result in partial
                  or full booking charges.
                </Box>

                <Box component="li">
                  • Rescheduling is subject to availability.
                </Box>
              </Box>
            </Box>
          </Box>

          {/* SECTION */}
          <Box>
            <Box component="h2" className="text-2xl font-accent text-primaryColor mb-4">
              Travel & Destination Bookings
            </Box>

            <Box component="p" className="text-gray-600 leading-relaxed">
              For destination or outstation bookings, travel,
              accommodation, and related expenses may be applicable
              and are to be discussed prior to confirmation.
            </Box>
          </Box>

          {/* SECTION */}
          <Box>
            <Box component="h2" className="text-2xl font-accent text-primaryColor mb-4">
              Intellectual Property
            </Box>

            <Box component="p" className="text-gray-600 leading-relaxed">
              All website content, branding, images, and creative work
              displayed on this website remain the intellectual property
              of Makeup by Shreya unless otherwise stated.
            </Box>
          </Box>

          {/* SECTION */}
          <Box>
            <Box component="h2" className="text-2xl font-accent text-primaryColor mb-4">
              Limitation of Liability
            </Box>

            <Box component="p" className="text-gray-600 leading-relaxed">
              Makeup by Shreya shall not be held responsible for
              delays, technical interruptions, or circumstances
              beyond reasonable control affecting appointments
              or website functionality.
            </Box>
          </Box>

          {/* SECTION */}
          <Box>
            <Box component="h2" className="text-2xl font-accent text-primaryColor mb-4">
              Contact
            </Box>

            <Box component="p" className="text-gray-600 leading-relaxed">
              For questions regarding these Terms of Use,
              please contact:
            </Box>

            <Box className="mt-4 text-gray-600 space-y-1">
              <Box component="p">Makeup by Shreya</Box>
              <Box component="p">Email: makeupbyshreyasingh@gmail.com</Box>
              <Box component="p">Phone: +91 7247874192</Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default TermsOfUse;