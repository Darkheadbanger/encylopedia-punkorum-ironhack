import { Link, useSearchParams } from "react-router-dom";
import type { BandInterface } from "../types";
import {
  DEFAULT_CATEGORY,
  SEARCH_CATEGORIES,
  isSearchCategory,
  matchesIn,
} from "../searchCategories";
import "../styles/Search.css";

function SearchResults({ bands }: { bands: BandInterface[] }) {
  const [searchParams] = useSearchParams();
  const term = (searchParams.get("q") ?? "").trim().toLowerCase();

  // An unknown or missing category falls back to band names, so an old link still works.
  const inParam = searchParams.get("in");
  const category = isSearchCategory(inParam) ? inParam : DEFAULT_CATEGORY;

  if (!term) {
    return (
      <p className="search-empty">
        Type a band name in the search box above to look it up in the encyclopedia.
      </p>
    );
  }

  const results = bands.filter((band) => matchesIn(band, term, category));

  return (
    <>
      <h2 className="search-title">
        Search: "{searchParams.get("q")}"
        {category !== DEFAULT_CATEGORY && (
          <span className="search-category"> in {SEARCH_CATEGORIES[category].label}</span>
        )}
      </h2>

      <section className="search-panel" aria-label={`In the encyclopedia (${results.length})`}>
        <h3>In the encyclopedia ({results.length})</h3>
        {results.length > 0 ? (
          <ul className="search-list">
            {results.map((band) => (
              <li key={band.id}>
                <Link to={`/bands/${band.id}`}>{band.name}</Link>
                <span className="search-meta">
                  {[band.country, band.formed, band.genre[0]].filter(Boolean).join(" · ")}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="search-none">No band matches "{searchParams.get("q")}" here yet.</p>
        )}
      </section>
    </>
  );
}

export default SearchResults;
