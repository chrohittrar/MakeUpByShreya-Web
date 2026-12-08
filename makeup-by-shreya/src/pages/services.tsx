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
  return <section className="service-page"><Seo title={item.name} description={item.copy} path={`/services/${service}`}/><div className="service-hero"><div><p className="eyebrow">{item.eyebrow}</p><h1>{item.name}</h1><p>{item.copy}</p><div className="service-actions"><Link to="/book-appointment">Plan my look <ArrowRight/></Link><Link to="/portfolio">View portfolio</Link></div></div><img className={item === services.bridal ? "service-hero-bridal-image" : undefined} src={images[item.slot]} onError={(event) => fallbackOnImageError(event, item.slot)} alt={siteImageAlt(images[item.slot], item.slot, `${item.name} by Shreya Singh`)} /></div><div className="service-detail"><div><p className="eyebrow">The experience</p><h2>Considered from the first brushstroke.</h2><p>Every booking begins with your preferences—not a one-look-fits-all template. Final pricing is confirmed after date, location and requirements are reviewed.</p><span><MapPin/> Based in Delhi · Destination bookings available</span></div><aside><p className="eyebrow">What’s included</p>{item.includes.map(x=><div key={x}><Check/>{x}</div>)}<strong>{item.price}</strong><Link to="/book-appointment">Check availability <ArrowRight/></Link></aside></div></section>;
};
export default Services;
