import { useEffect } from "react";

type Props = { title: string; description: string; path: string };

const Seo = ({ title, description, path }: Props) => {
  useEffect(() => {
    document.title = `${title} | Makeup by Shreya`;
    const setMeta = (selector: string, attribute: string, value: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector);
      if (!element) { element = document.createElement("meta"); document.head.appendChild(element); }
      element.setAttribute(attribute, value);
      element.setAttribute("content", value === "og:title" ? title : value === "og:url" ? `${window.location.origin}${path}` : description);
    };
    setMeta('meta[name="description"]', "name", "description");
    setMeta('meta[property="og:title"]', "property", "og:title");
    setMeta('meta[property="og:description"]', "property", "og:description");
    setMeta('meta[property="og:url"]', "property", "og:url");
  }, [title, description, path]);
  return null;
};

export default Seo;
