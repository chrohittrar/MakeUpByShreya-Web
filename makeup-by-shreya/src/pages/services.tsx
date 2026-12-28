import Box from "@mui/material/Box";
import { ArrowRight, Check, MapPin } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import Seo from "../components/seo";
import { fallbackOnImageError, siteImageAlt, useSiteImages } from "../utils/use-site-images";

const services = {
  bridal: { name:"Bridal Makeup", eyebrow:"For the day you will remember forever", slot:"service-bridal" as const, price:"From ₹27,999", copy:"A bespoke, skin-focused bridal look designed around your features, outfit, jewellery and celebration.", includes:["Personal beauty consultation","Luxury long-wear makeup","Signature hairstyling options","Lashes and final finishing","Veil, dupatta or jewellery setting"] },
  engagement: { name:"Engagement & Pre-Bridal", eyebrow:"Modern celebration beauty", slot:"service-engagement" as const, price:"From ₹12,500", copy:"Refined, luminous artistry for engagement, roka, cocktail, haldi, mehndi and reception celebrations.", includes:["Look planning consultation","Premium makeup application","Event-ready finishing","Optional hairstyling and draping","Personalised product choices"] },
  occasion: { name:"Party & Occasion Makeup", eyebrow:"Polished beauty for every celebration", slot:"service-party" as const, price:"From ₹6,500", copy:"Camera-ready makeup that still feels like you, tailored to the occasion, time of day and outfit.", includes:["Skin preparation","Custom makeup look","Premium lashes","Long-wear finishing","Optional hair and draping"] },
};

const Services = () => {
  const images = useSiteImages();
  const { service = "bridal" } = useParams();
  const item = services[service as keyof typeof services] || services.bridal;
  return <Box component="section" className="service-page"><Seo title={item.name} description={item.copy} path={`/services/${service}`}/><Box className="service-hero"><Box><Box component="p" className="eyebrow">{item.eyebrow}</Box><Box component="h1">{item.name}</Box><Box component="p">{item.copy}</Box><Box className="service-actions"><Link to="/book-appointment">Plan my look <ArrowRight/></Link><Link to="/portfolio">View portfolio</Link></Box></Box><img className={item === services.bridal ? "service-hero-bridal-image" : undefined} src={images[item.slot]} onError={(event) => fallbackOnImageError(event, item.slot)} alt={siteImageAlt(images[item.slot], item.slot, `${item.name} by Shreya Singh`)} /></Box><Box className="service-detail"><Box><Box component="p" className="eyebrow">The experience</Box><Box component="h2">Considered from the first brushstroke.</Box><Box component="p">Every booking begins with your preferences—not a one-look-fits-all template. Final pricing is confirmed after date, location and requirements are reviewed.</Box><Box component="span"><MapPin/> Based in Delhi · Destination bookings available</Box></Box><Box component="aside"><Box component="p" className="eyebrow">What’s included</Box>{item.includes.map(x=><Box key={x}><Check/>{x}</Box>)}<Box component="strong">{item.price}</Box><Link to="/book-appointment">Check availability <ArrowRight/></Link></Box></Box></Box>;
};
export default Services;
