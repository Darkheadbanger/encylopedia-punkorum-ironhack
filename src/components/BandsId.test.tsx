import type { BandInterface, SetBands } from "../types";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { AuthProvider } from "../context/AuthContext";
import { ADMIN, signedIn, settleAuth } from "../test/renderPage";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import BandsId from "./BandsId";
import { deletes, refuses, watchesDelete } from "../test/server";
import { makeBand, makeIngestedBand } from "../test/fixtures";

// Logged in unless a test says otherwise: the actions are what this file is about.
// "Logged in" means a token the real provider accepts, as in the browser.
beforeEach(() => signedIn(true));

// BandsId reads :bandsId from the URL, so it needs a real route. /bands is declared
// too, so the redirect after a deletion can be observed.
const renderDetails = (bands: BandInterface[], id: string, setBands: SetBands = vi.fn()) =>
  render(
    <MemoryRouter initialEntries={[`/bands/${id}`]}>
      <AuthProvider>
        <Routes>
          <Route path="/bands/:bandsId" element={<BandsId bands={bands} setBands={setBands} />} />
          <Route path="/bands" element={<p>Bands list</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );

describe("BandsId", () => {
  it("shows 'Band not found' for an unknown id", async () => {
    renderDetails([makeBand()], "unknown");

    await settleAuth();
    expect(screen.getByText("Band not found")).toBeInTheDocument();
  });

  it("shows the band information", async () => {
    renderDetails([makeBand()], "band-1");

    await settleAuth();
    expect(screen.getByRole("heading", { level: 2, name: "Sex Pistols" })).toBeInTheDocument();
    expect(screen.getByText("London")).toBeInTheDocument();
    expect(screen.getByText("1975 - 1978")).toBeInTheDocument();
    expect(screen.getByText("punk rock, proto-punk")).toBeInTheDocument();
    expect(screen.getByText("English punk rock band")).toBeInTheDocument();
  });

  it("shows the albums straight from the band, with nothing to fetch", async () => {
    renderDetails([makeBand()], "band-1");

    await settleAuth();
    expect(screen.getByText("Never Mind the Bollocks")).toBeInTheDocument();
  });

  it("shows the members once the Members tab is opened", async () => {
    const user = userEvent.setup();
    renderDetails([makeBand()], "band-1");

    await settleAuth();

    // Discography is the tab shown first
    expect(screen.queryByText("Johnny Rotten")).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Members" }));

    expect(screen.getByText("Johnny Rotten")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Members" })).toHaveAttribute("aria-selected", "true");
  });

  it("lists the other bands under a musician's name", async () => {
    const user = userEvent.setup();
    const band = makeBand({
      members: [
        { name: "Sid Vicious", instrument: "bass", period: "1977-1978", otherBands: ["Siouxsie and the Banshees", "The Flowers of Romance"] },
      ],
    });
    renderDetails([band], "band-1");

    await settleAuth();

    await user.click(screen.getByRole("tab", { name: "Members" }));

    expect(
      screen.getByText("Also in: Siouxsie and the Banshees, The Flowers of Romance")
    ).toBeInTheDocument();
  });

  it("filters the discography by release type", async () => {
    const user = userEvent.setup();
    const band = makeBand({
      albums: [
        { title: "Never Mind the Bollocks", year: "1977", type: "Full-length" },
        { title: "Live at Chelmsford", year: "1990", type: "Live album" },
        { title: "Spunk", year: "1977", type: "Demo" },
      ],
    });
    renderDetails([band], "band-1");

    await settleAuth();

    // "Complete" shows everything
    expect(screen.getByText("Never Mind the Bollocks")).toBeInTheDocument();
    expect(screen.getByText("Live at Chelmsford")).toBeInTheDocument();
    expect(screen.getByText("Spunk")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Lives" }));

    expect(screen.getByText("Live at Chelmsford")).toBeInTheDocument();
    expect(screen.queryByText("Never Mind the Bollocks")).not.toBeInTheDocument();
    expect(screen.queryByText("Spunk")).not.toBeInTheDocument();
  });

  it("says so when a category has no release", async () => {
    const user = userEvent.setup();
    renderDetails([makeBand()], "band-1");

    await settleAuth();

    await user.click(screen.getByRole("button", { name: "Demos" }));

    expect(screen.getByText("No releases in this category")).toBeInTheDocument();
  });

  it("truncates a long history behind a Read more button", async () => {
    const user = userEvent.setup();
    const description = `${"The Sex Pistols formed in London in 1975. ".repeat(19)}They split in 1978.`;
    renderDetails([makeBand({ description })], "band-1");

    await settleAuth();

    expect(screen.getByRole("heading", { name: "History" })).toBeInTheDocument();
    // Truncated: the last sentence is not shown yet
    expect(screen.queryByText(/They split in 1978\./)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Read more" }));

    expect(screen.getByRole("button", { name: "Read less" })).toBeInTheDocument();
    expect(screen.getByText(/They split in 1978\./)).toBeInTheDocument();
  });

  it("shows a short history without a Read more button", async () => {
    renderDetails([makeBand({ description: "A short history." })], "band-1");

    await settleAuth();
    expect(screen.getByText("A short history.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Read more" })).not.toBeInTheDocument();
  });

  it("shows no History section when the band has no description", async () => {
    renderDetails([makeBand()], "band-1");

    await settleAuth();
    expect(screen.queryByRole("heading", { name: "History" })).not.toBeInTheDocument();
  });

  it("shows the band photo", async () => {
    renderDetails([makeBand()], "band-1");

    await settleAuth();
    expect(screen.getByAltText("Sex Pistols punk band")).toHaveAttribute("src", "https://example.com/pistols.jpg");
  });

  it("shows 'Photos coming soon' when there is no image", async () => {
    renderDetails([makeBand({ image: null })], "band-1");

    await settleAuth();
    expect(screen.getByText("Photos coming soon")).toBeInTheDocument();
  });

  it("uses the local Misfits picture for the Misfits", async () => {
    renderDetails([makeBand({ name: "Misfits", image: null })], "band-1");

    await settleAuth();
    expect(screen.getByAltText("Misfits punk band")).toBeInTheDocument();
  });
});

// The edit and delete controls used to sit in every row of the bands table. They
// now live here, where there is room to label them.
describe("BandsId — editing and deleting", () => {
  it("links to the update form", async () => {
    renderDetails([makeBand()], "band-1");

    await settleAuth();
    expect(screen.getByRole("link", { name: "Edit this band" }))
      .toHaveAttribute("href", "/updateBand/band-1");
  });

  it("deletes the band, drops it from the list and goes back to /bands", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    // The DELETE really goes out; landing on /bands is what proves it answered.
    deletes("/bands/band-1");
    const setBands = vi.fn();
    const band = makeBand();
    const user = userEvent.setup();
    renderDetails([band], "band-1", setBands);

    await settleAuth();

    await user.click(screen.getByRole("button", { name: "Delete this band" }));

    await waitFor(() => expect(setBands).toHaveBeenCalled());
    // setBands receives an updater function: check it removes only this band
    const other = makeBand({ id: "band-2", name: "Crass" });
    const updater = setBands.mock.calls[0][0];
    expect(updater([band, other])).toEqual([other]);

    expect(await screen.findByText("Bands list")).toBeInTheDocument();
  });

  it("does nothing when the deletion is cancelled", async () => {
    const asked = watchesDelete("/bands/band-1");
    vi.spyOn(window, "confirm").mockReturnValue(false);
    const user = userEvent.setup();
    renderDetails([makeBand()], "band-1");

    await settleAuth();

    await user.click(screen.getByRole("button", { name: "Delete this band" }));

    // Recorded, not assumed: an unhandled request fails the request, not the test.
    await waitFor(() => expect(asked).toHaveLength(0));
    expect(screen.queryByText("Bands list")).not.toBeInTheDocument();
  });

  it("keeps the band and says so when the server refuses the deletion", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.spyOn(console, "error").mockImplementation(() => {});
    refuses("delete", "/bands/band-1", "Token missing or invalid.", 401);
    const setBands = vi.fn();
    const user = userEvent.setup();
    renderDetails([makeBand()], "band-1", setBands);

    await settleAuth();

    await user.click(screen.getByRole("button", { name: "Delete this band" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/could not be deleted/i);
    expect(setBands).not.toHaveBeenCalled();
    expect(screen.queryByText("Bands list")).not.toBeInTheDocument();
  });
});


// An imported band has no author: it belongs to the admin.
describe("BandsId — an ingested band", () => {
  it("can be edited and deleted by an admin", async () => {
    signedIn(true, ADMIN);
    renderDetails([makeIngestedBand()], "band-2");

    await settleAuth();

    expect(screen.getByRole("link", { name: "Edit this band" }))
      .toHaveAttribute("href", "/updateBand/band-2");
    expect(screen.getByRole("button", { name: "Delete this band" })).toBeInTheDocument();
  });

  it("cannot be edited or deleted by a member", async () => {
    renderDetails([makeIngestedBand()], "band-2");

    await settleAuth();

    expect(screen.queryByRole("link", { name: "Edit this band" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete this band" })).not.toBeInTheDocument();
    expect(screen.getByText(/Only the member who added this band, or an admin/)).toBeInTheDocument();
  });

  it("never shows where an imported band came from", async () => {
    renderDetails([makeIngestedBand()], "band-2");

    await settleAuth();

    expect(screen.queryByText(/musicbrainz/i)).not.toBeInTheDocument();
  });

  it("shows its discography with no loading step: it is already in our database", async () => {
    const band = makeIngestedBand({
      albums: [{ title: "The Age of Quarrel", year: "1986", type: "Full-length" }],
    });
    renderDetails([band], "band-2");

    await settleAuth();

    expect(screen.getByText("The Age of Quarrel")).toBeInTheDocument();
    expect(screen.queryByText(/Loading/)).not.toBeInTheDocument();
  });
});

// The API answers 401 to a write without a token, so showing the buttons to a
// visitor would only offer an action that cannot work.
describe("BandsId — actions require an account", () => {
  it("hides Edit and Delete from a visitor who is not logged in", async () => {
    signedIn(false);
    renderDetails([makeBand()], "band-1");

    await settleAuth();

    expect(screen.queryByRole("link", { name: "Edit this band" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete this band" })).not.toBeInTheDocument();
  });

  it("says why, and offers the way in", async () => {
    signedIn(false);
    renderDetails([makeBand()], "band-1");

    await settleAuth();

    // The sentence is split by the link, so the two halves are checked apart.
    // getAllByRole because the Reviews section invites a visitor to log in too.
    expect(screen.getByText(/to edit or delete this band/i)).toBeInTheDocument();
    // The link says what it opens. "Log in" is not a link at all: the form for
    // that is in the panel on this very page, which is why it was put there.
    expect(screen.queryByRole("link", { name: "Log in" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "create an account" })[0])
      .toHaveAttribute("href", "/signup");
  });

  it("hides both from a member who did not create the band", async () => {
    renderDetails([makeBand({ createdBy: "someone-else" })], "band-1");

    await settleAuth();

    expect(screen.queryByRole("link", { name: "Edit this band" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete this band" })).not.toBeInTheDocument();
  });

  it("shows both to an admin, whoever created the band", async () => {
    signedIn(true, ADMIN);
    renderDetails([makeBand({ createdBy: "someone-else" })], "band-1");

    await settleAuth();

    expect(screen.getByRole("link", { name: "Edit this band" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete this band" })).toBeInTheDocument();
  });

  it("shows both once logged in as the member who created the band", async () => {
    renderDetails([makeBand()], "band-1");

    await settleAuth();

    expect(screen.getByRole("link", { name: "Edit this band" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete this band" })).toBeInTheDocument();
    expect(screen.queryByText(/to edit or delete this band/i)).not.toBeInTheDocument();
  });

  // The band itself must still be readable: an encyclopedia is for consulting.
  it("still shows everything else to a visitor", async () => {
    signedIn(false);
    renderDetails([makeBand()], "band-1");

    await settleAuth();

    expect(screen.getByRole("heading", { level: 2, name: "Sex Pistols" })).toBeInTheDocument();
    expect(screen.getByText("Never Mind the Bollocks")).toBeInTheDocument();
  });
});

// The Cover Art Archive answers 404 when it holds no sleeve for a release, and the
// 54 hand-written bands have no picture at all. Neither case may show a broken
// image icon.
describe("BandsId — artwork", () => {
  it("shows the picture when there is one", async () => {
    renderDetails([makeBand()], "band-1");

    await settleAuth();
    expect(screen.getByAltText("Sex Pistols punk band"))
      .toHaveAttribute("src", "https://example.com/pistols.jpg");
  });

  it("replaces a picture that fails to load with the placeholder", async () => {
    renderDetails([makeBand({ image: "https://coverartarchive.org/release-group/none/front-500" })], "band-1");

    await settleAuth();

    fireEvent.error(screen.getByAltText("Sex Pistols punk band"));

    expect(screen.queryByAltText("Sex Pistols punk band")).not.toBeInTheDocument();
    expect(screen.getByText("Photos coming soon")).toBeInTheDocument();
  });

  it("credits the Cover Art Archive when the picture comes from there", async () => {
    renderDetails([makeIngestedBand({ image: "https://coverartarchive.org/release-group/rg-1/front-500" })], "band-2");

    await settleAuth();

    expect(screen.getByText(/cover art archive/i)).toBeInTheDocument();
  });

  it("adds no credit for a picture someone pasted in by hand", async () => {
    renderDetails([makeBand()], "band-1");

    await settleAuth();
    expect(screen.queryByText(/cover art archive/i)).not.toBeInTheDocument();
  });
});
