import type { BandInterface } from "../types";
import "../styles/MainPage.css";
import { Link } from "react-router-dom";

function MainPage({bands}: { bands: BandInterface[] }) {
  return (
    <main className="main-content">
      <section className="main-section-container">
          <p>There are currently {bands.length} bands in Encyclopaedia Punkorum.</p>
        <div className="main-choice">
          <Link to="/bands">Bands</Link>
          <Link to="/genres">Genres</Link>
        </div>
      </section>
    </main>
  );
}

export default MainPage;
