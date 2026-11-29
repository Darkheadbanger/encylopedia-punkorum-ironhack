import { describe, it, expect, vi, afterEach } from "vitest";
import { screen } from "@testing-library/react";
import { renderPage, expectShell } from "../test/renderPage";
import HelpPage from "./HelpPage";

// The real <AuthProvider> runs here: nothing about authentication is faked.
afterEach(() => vi.restoreAllMocks());

describe("HelpPage", () => {
  it("is titled and introduces the page", () => {
    renderPage(<HelpPage />);

    expectShell();
    expect(screen.getByRole("heading", { level: 2, name: "Help" })).toBeInTheDocument();
    expect(screen.getByText(/browse and contribute/i)).toBeInTheDocument();
  });

  // This page used to explain why half the bands could not be edited. They all can
  // now, so what it must explain instead is where a band came from — and that
  // nothing is read from MusicBrainz while browsing.
  it("explains where the bands come from and that they are all editable", () => {
    renderPage(<HelpPage />);

    expect(screen.getByRole("heading", { name: /Where do the bands come from/i })).toBeInTheDocument();
    expect(screen.getByText(/Only the member who added a band, or an admin/i)).toBeInTheDocument();
  });

  it("never mentions an import from an external source", () => {
    renderPage(<HelpPage />);
    expect(screen.queryByText(/musicbrainz/i)).not.toBeInTheDocument();
  });

  it("links to the rest of the site", () => {
    renderPage(<HelpPage />);
    expect(screen.getAllByRole("link").length).toBeGreaterThan(1);
  });
});
