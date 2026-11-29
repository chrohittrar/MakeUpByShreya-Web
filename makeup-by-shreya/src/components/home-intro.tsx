import { Link } from "react-router-dom";
import "./home-intro.css";

const HomeIntro = () => (
  <section className="home-section home-intro" aria-labelledby="home-intro-title">
    <div className="home-intro-inner">
      <p className="eyebrow home-intro-label">A note from Shreya</p>
      <div className="home-intro-content">
        <h2 id="home-intro-title">Beauty that feels like <em>you.</em></h2>
        <p>
          Every face has its own story. My approach is to create timeless,
          refined makeup that brings out what makes you feel your most confident.
        </p>
        <Link to="/about">Meet the artist</Link>
      </div>
    </div>
  </section>
);

export default HomeIntro;
