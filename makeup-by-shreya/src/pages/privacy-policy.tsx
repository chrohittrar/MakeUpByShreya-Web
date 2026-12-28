import Box from "@mui/material/Box";
// src/pages/privacy-policy.tsx

const PrivacyPolicy = () => {
  return (
    <Box component="section" className="bg-[#FBF6F2] py-28 md:py-36">
      <Box className="max-w-4xl mx-auto px-6">
        
        {/* HEADING */}
        <Box className="text-center mb-20">
          <Box component="p" className="text-xs tracking-[0.35em] uppercase text-gray-400 mb-4">
            LEGAL
          </Box>

          <Box component="h1" className="text-4xl sm:text-5xl md:text-7xl font-accent text-primaryColor tracking-tight mb-5">
            Privacy Policy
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
              Introduction
            </Box>

            <Box component="p" className="text-gray-600 leading-relaxed">
              Makeup by Shreya respects your privacy and is committed
              to protecting your personal information. This policy
              explains how your information is collected, used,
              and stored when you interact with this website.
            </Box>
          </Box>

          {/* SECTION */}
          <Box>
            <Box component="h2" className="text-2xl font-accent text-primaryColor mb-4">
              Information Collected
            </Box>

            <Box className="space-y-3 text-gray-600 leading-relaxed">
              <Box component="p">
                The following information may be collected through
                booking or contact forms:
              </Box>

              <Box component="ul" className="space-y-2 pl-5">
                <Box component="li">• Full name</Box>
                <Box component="li">• Email address</Box>
                <Box component="li">• Phone number</Box>
                <Box component="li">• Appointment preferences</Box>
                <Box component="li">• Messages or inquiries</Box>
              </Box>
            </Box>
          </Box>

          {/* SECTION */}
          <Box>
            <Box component="h2" className="text-2xl font-accent text-primaryColor mb-4">
              How Your Information Is Used
            </Box>

            <Box className="space-y-3 text-gray-600 leading-relaxed">
              <Box component="p">Your information may be used to:</Box>

              <Box component="ul" className="space-y-2 pl-5">
                <Box component="li">• Respond to inquiries</Box>
                <Box component="li">• Confirm appointments</Box>
                <Box component="li">• Send booking updates</Box>
                <Box component="li">• Improve user experience</Box>
                <Box component="li">• Provide customer support</Box>
              </Box>
            </Box>
          </Box>

          {/* SECTION */}
          <Box>
            <Box component="h2" className="text-2xl font-accent text-primaryColor mb-4">
              Third-Party Services
            </Box>

            <Box component="p" className="text-gray-600 leading-relaxed">
              This website may use trusted third-party services such as
              EmailJS for appointment communication and message delivery.
              These services may process limited information required
              to complete booking-related functionality.
            </Box>
          </Box>

          {/* SECTION */}
          <Box>
            <Box component="h2" className="text-2xl font-accent text-primaryColor mb-4">
              Data Protection
            </Box>

            <Box component="p" className="text-gray-600 leading-relaxed">
              Reasonable measures are taken to protect your information
              against unauthorized access, misuse, or disclosure.
              However, no online transmission can be guaranteed
              completely secure.
            </Box>
          </Box>

          {/* SECTION */}
          <Box>
            <Box component="h2" className="text-2xl font-accent text-primaryColor mb-4">
              Contact
            </Box>

            <Box component="p" className="text-gray-600 leading-relaxed">
              For any questions regarding this Privacy Policy,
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

export default PrivacyPolicy;