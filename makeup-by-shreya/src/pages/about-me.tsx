import { Link } from "react-router-dom";
import { fallbackOnImageError, siteImageAlt, useSiteImages } from "../utils/use-site-images";
import "./about-me.css";

const AboutMe = () => {
  const images = useSiteImages();
  return (
    <section id="about-me" className="about-page">
      <div className="about-shell">
        <header className="about-intro">
          <div>
            <p className="about-eyebrow">Behind the artistry</p>
            <h1>Meet <em>Shreya.</em></h1>
          </div>
          <p className="about-intro-note">Professional makeup artist<br />Creating beauty that feels like you.</p>
        </header>
        <div className="about-story">
          <figure className="about-portrait">
            <div className="about-portrait-frame">
              <img src={images.about} onError={(event) => fallbackOnImageError(event, "about")} alt={siteImageAlt(images.about, "about", "Shreya Singh, makeup artist")} />
            </div>
            <figcaption><span>Shreya Singh</span><span>Makeup artist</span></figcaption>
          </figure>
          <div className="about-copy">
            <p className="about-eyebrow">A note from Shreya</p>
            <h2>Creating beauty that <em>feels timeless.</em></h2>
            <div className="about-body">
              <p>
                Beauty has always been more than a profession to me—it&apos;s an art
                form, a language, and a way of helping people see themselves
                with newfound confidence.
              </p>
              <p>
                I&apos;m Shreya, a professional makeup artist dedicated to creating
                timeless, refined looks that enhance rather than transform. My
                philosophy is simple: the most beautiful makeup is the kind that
                still feels like you—only more confident, radiant, and unforgettable.
              </p>
              <p>
                Every face tells a different story, which is why I approach each
                client with intention, precision, and a deep appreciation for
                individuality. Whether it&apos;s the emotion of a bridal morning, an
                editorial shoot, or a special celebration, I believe makeup should
                never overpower your features—it should elevate them.
              </p>
            </div>
            <Link className="about-link" to="/portfolio">Explore the portfolio</Link>
          </div>
        </div>
        <blockquote className="about-quote">
          <p>“Luxury isn&apos;t created with expensive products—it&apos;s created through intention, artistry, and attention to every detail.”</p>
          <cite>— Shreya</cite>
        </blockquote>
      </div>
    </section>
  );
};

export default AboutMe;
