import type { SiteImageSlot } from "./portfolio-photos";

// A neutral, decorative background preserves each layout until a photo is uploaded.
const placeholder = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200"><defs><linearGradient id="a" x2="1" y2="1"><stop stop-color="#b9a39b"/><stop offset="1" stop-color="#695453"/></linearGradient><radialGradient id="b"><stop stop-color="#e8d8ce" stop-opacity=".24"/><stop offset="1" stop-color="#e8d8ce" stop-opacity="0"/></radialGradient></defs><path fill="url(#a)" d="M0 0h900v1200H0z"/><ellipse fill="url(#b)" cx="260" cy="240" rx="700" ry="650"/></svg>')}`;

export const siteImageFallbacks: Record<SiteImageSlot, string> = {
  "home-hero": placeholder,
  about: placeholder,
  classes: placeholder,
  "service-bridal": placeholder,
  "service-engagement": placeholder,
  "service-party": placeholder,
  "showcase-1": placeholder,
  "showcase-2": placeholder,
  "showcase-3": placeholder,
  "showcase-4": placeholder,
};
