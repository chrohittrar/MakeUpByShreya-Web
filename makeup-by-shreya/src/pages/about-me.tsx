import Box from "@mui/material/Box";
import { Link } from "react-router-dom";
import { fallbackOnImageError, siteImageAlt, useSiteImages } from "../utils/use-site-images";
import "./about-me.css";

const AboutMe = () => {
  const images = useSiteImages();
  return (
    <Box component="section" id="about-me" className="about-page">
      <Box className="about-shell">
        <Box component="header" className="about-intro">
          <Box>
            <Box component="p" className="about-eyebrow">Behind the artistry</Box>
            <Box component="h1">Meet <em>Shreya.</em></Box>
          </Box>
          <Box component="p" className="about-intro-note">Professional makeup artist<br />Creating beauty that feels like you.</Box>
        </Box>
        <Box className="about-story">
          <Box component="figure" className="about-portrait">
            <Box className="about-portrait-frame">
              <img src={images.about} onError={(event) => fallbackOnImageError(event, "about")} alt={siteImageAlt(images.about, "about", "Shreya Singh, makeup artist")} />
            </Box>
            <Box component="figcaption"><Box component="span">Shreya Singh</Box><Box component="span">Makeup artist</Box></Box>
          </Box>
          <Box className="about-copy">
            <Box component="p" className="about-eyebrow">A note from Shreya</Box>
            <Box component="h2">Creating beauty that <em>feels timeless.</em></Box>
            <Box className="about-body">
              <Box component="p">
                Beauty has always been more than a profession to me—it&apos;s an art
                form, a language, and a way of helping people see themselves
                with newfound confidence.
              </Box>
              <Box component="p">
                I&apos;m Shreya, a professional makeup artist dedicated to creating
                timeless, refined looks that enhance rather than transform. My
                philosophy is simple: the most beautiful makeup is the kind that
                still feels like you—only more confident, radiant, and unforgettable.
              </Box>
              <Box component="p">
                Every face tells a different story, which is why I approach each
                client with intention, precision, and a deep appreciation for
                individuality. Whether it&apos;s the emotion of a bridal morning, an
                editorial shoot, or a special celebration, I believe makeup should
                never overpower your features—it should elevate them.
              </Box>
            </Box>
            <Link className="about-link" to="/portfolio">Explore the portfolio</Link>
          </Box>
        </Box>
        <Box component="blockquote" className="about-quote">
          <Box component="p">“Luxury isn&apos;t created with expensive products—it&apos;s created through intention, artistry, and attention to every detail.”</Box>
          <Box component="cite">— Shreya</Box>
        </Box>
      </Box>
    </Box>
  );
};

export default AboutMe;
