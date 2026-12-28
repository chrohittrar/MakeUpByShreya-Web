import Box from "@mui/material/Box";
import { ArrowUpRight, AtSign, Mail, MapPin, Phone } from "lucide-react";

const contactItems = [
  { label: "Call", value: "+91 72478 74192", href: "tel:+917247874192", icon: Phone },
  { label: "Email", value: "makeupbyshreyasingh@gmail.com", href: "mailto:makeupbyshreyasingh@gmail.com", icon: Mail },
  { label: "Instagram", value: "@artistryby__shreya", href: "https://www.instagram.com/artistryby__shreya", icon: AtSign, external: true },
  { label: "Based in", value: "Delhi, India", icon: MapPin },
];

const Contact = () => (
  <Box component="section" className="bg-[#F7F4EF] px-6 sm:px-10 lg:px-16">
    <Box className="mx-auto max-w-6xl">
      <Box className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
        <Box className="max-w-xl">
          <Box component="p" className="eyebrow text-primaryColor">Get in touch</Box>
          <Box component="h1" className="mt-6 font-accent text-5xl leading-[0.98] text-[#2B1E14] sm:text-6xl lg:text-7xl">
            Beauty begins with a conversation.
          </Box>
          <Box component="p" className="mt-7 max-w-md text-base leading-8 text-[#766C70]">
            Planning your special day, looking for a glam session, or interested in a makeup class? I’d love to hear from you.
          </Box>
          <a
            href="https://wa.me/917247874192"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center justify-center gap-4 bg-[#5A354E] px-7 py-4 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#321E2D]"
          >
            Chat on WhatsApp <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <Box component="p" className="mt-4 text-sm text-[#867A74]">For a quick response, send me a message.</Box>
        </Box>

        <Box className="border border-[#5A354E]/15 bg-[#FFFDFA] p-6 sm:p-10">
          <Box component="p" className="eyebrow text-[#867A74]">Contact details</Box>
          <Box component="h2" className="mt-3 font-accent text-3xl text-[#2B1E14] sm:text-4xl">Let’s connect</Box>
          <Box className="mt-6 divide-y divide-[#5A354E]/15 border-y border-[#5A354E]/15">
            {contactItems.map(({ label, value, href, icon: Icon, external }) => (
              <Box key={label} className="flex items-start gap-4 py-5">
                <Box component="span" className="grid h-10 w-10 shrink-0 place-items-center bg-[#F3EBEF] text-[#5A354E]">
                  <Icon size={18} aria-hidden="true" />
                </Box>
                <Box className="min-w-0 flex-1">
                  <Box component="p" className="mb-1 text-[10px] uppercase tracking-[0.2em] text-[#867A74]">{label}</Box>
                  {href ? (
                    <a
                      href={href}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noopener noreferrer" : undefined}
                      className="break-all text-sm leading-6 text-[#2B1E14] transition-colors hover:text-[#A05D83] sm:text-base"
                    >
                      {value}
                    </a>
                  ) : <Box component="p" className="text-sm leading-6 text-[#2B1E14] sm:text-base">{value}</Box>}
                </Box>
                {href && <ArrowUpRight size={16} className="mt-3 shrink-0 text-[#A7959F]" aria-hidden="true" />}
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  </Box>
);

export default Contact;
