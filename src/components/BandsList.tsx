import "../styles/BandsList.css";
import { Link } from "react-router-dom";
import type { BandInterface } from "../types";

// Genres are multi-word ("punk rock", "New York Punk"), so a space alone would
// run them together into one unreadable line.
const GENRE_SEPARATOR = " · ";

// One row of the bands table. Edit and delete are on the band's own page.
function BandsList({band}: { band: BandInterface }) {
  const genres = band.genre.length ? band.genre.join(GENRE_SEPARATOR) : "N/A";
  const isActive = band.status === "Active";

  return (
    <tr className="band-list-container">
      <td className="band-id">
        <div className="band-name">
          <Link to={`/bands/${band.id}`} >
            <p>{band.name}</p>
          </Link>
        </div>
      </td>
      <td>{band.country || "N/A"}</td>
      <td className="genre">{genres}</td>
      <td className={isActive ? "still-active" : "not-active"}>{band.status || "N/A"}</td>
    </tr>
  );
}

export default BandsList;
