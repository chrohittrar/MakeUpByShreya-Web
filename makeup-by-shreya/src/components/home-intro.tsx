import Box from "@mui/material/Box";
import { Link } from "react-router-dom";
import "./home-intro.css";

const HomeIntro = () => (
  <Box component="section" className="home-section home-intro" aria-labelledby="home-intro-title">
    <Box className="home-intro-inner">
      <p className="eyebrow home-intro-label">A note from Shreya</p>
      <Box className="home-intro-content">
        <h2 id="home-intro-title">Beauty that feels like <em>you.</em></h2>
        <p>
          Every face has its own story. My approach is to create timeless,
          refined makeup that brings out what makes you feel your most confident.
        </p>
        <Link to="/about">Meet the artist</Link>
      </Box>
    </Box>
  </Box>
);

export default HomeIntro;
