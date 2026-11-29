// The arrow under the logo: goes back to the previous page, like the browser's
// back button. Hidden on the home page.

import { useLocation, useNavigate } from "react-router-dom";
import "../styles/BackButton.css";

function BackButton() {
  const navigate = useNavigate();
  const location = useLocation();

  if (location.pathname === "/") return null;

  // "default" is the key of the first page of the visit: there is no previous
  // page in the site, so the arrow goes home instead of leaving the site.
  const goBack = () => (location.key === "default" ? navigate("/") : navigate(-1));

  return (
    <button type="button" className="back-button" onClick={goBack}>
      <span aria-hidden="true">←</span> Back
    </button>
  );
}

export default BackButton;
