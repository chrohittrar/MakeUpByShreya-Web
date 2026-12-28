import Box from "@mui/material/Box";
import "./loader.css";

const Loader = ({ exiting = false }: { exiting?: boolean }) => (
  <Box className={`site-loader${exiting ? " is-exiting" : ""}`} role="status" aria-label="Loading Makeup by Shreya">
    <span className="site-loader-mark" aria-hidden="true">
      <span>m</span><span>b</span><span>s</span>
    </span>
  </Box>
);

export default Loader;
