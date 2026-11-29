import type { BandInterface } from "../types";
import Navbar from "../components/Navbar";
import LoginPanel from "../pages/Auth/LoginPanel";
import RandomInfos from "../components/RandomInfos";
import SearchResults from "../components/SearchResults";

function SearchPage({ bands }: { bands: BandInterface[] }) {
  return (
    <div className="header-login-panel">
      <div className="aside-container">
        <LoginPanel />
        <RandomInfos />
      </div>
      <Navbar />
      <div className="main-page">
        <SearchResults bands={bands} />
      </div>
    </div>
  );
}

export default SearchPage;
