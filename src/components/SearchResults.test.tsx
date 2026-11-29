import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import SearchResults from "./SearchResults";
import { makeBand } from "../test/fixtures";

const renderSearch = (query: string, bands = [makeBand()]) =>
  render(
    <MemoryRouter initialEntries={[`/search${query}`]}>
      <Routes>
        <Route path="/search" element={<SearchResults bands={bands} />} />
        <Route path="/bands/:bandsId" element={<p>Band page</p>} />
      </Routes>
    </MemoryRouter>
  );

describe("SearchResults — no search yet", () => {
  it("invites the visitor to type instead of searching for nothing", () => {
    renderSearch("");
    expect(screen.getByText(/type a band name/i)).toBeInTheDocument();
  });

  it("ignores a term made of spaces", () => {
    renderSearch("?q=%20%20");
    expect(screen.getByText(/type a band name/i)).toBeInTheDocument();
  });
});

describe("SearchResults — what we already have", () => {
  it("lists the matching bands of the encyclopedia", () => {
    renderSearch("?q=pistols");

    const ours = screen.getByRole("region", { name: /in the encyclopedia/i });
    expect(ours).toHaveTextContent("Sex Pistols");
  });

  it("links each of them to its page", () => {
    renderSearch("?q=pistols");

    expect(screen.getByRole("link", { name: "Sex Pistols" }))
      .toHaveAttribute("href", "/bands/band-1");
  });

  it("matches on the genre too, not only the name", () => {
    renderSearch("?q=proto-punk");
    expect(screen.getByRole("region", { name: /in the encyclopedia/i }))
      .toHaveTextContent("Sex Pistols");
  });

  it("says so when we have nothing, rather than showing an empty box", () => {
    renderSearch("?q=cro-mags");

    expect(screen.getByRole("region", { name: /in the encyclopedia/i }))
      .toHaveTextContent(/no band/i);
  });

  it("never mentions an external source or offers an import", () => {
    renderSearch("?q=pistols");

    expect(screen.queryByText(/musicbrainz/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /import/i })).not.toBeInTheDocument();
  });
});
