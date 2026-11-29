import type { BandInterface, SetBands } from "../types";
import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import UpdateBandForm from "./UpdateBandForm";
import { captures, refuses } from "../test/server";
import { httpError } from "../httpError";
import { makeBand, makeIngestedBand } from "../test/fixtures";

// Fake destination pages let us check where the form navigates
const renderForm = (bands: BandInterface[], id: string, setBands: SetBands = vi.fn()) =>
  render(
    <MemoryRouter initialEntries={[`/updateBand/${id}`]}>
      <Routes>
        <Route path="/updateBand/:updateId" element={<UpdateBandForm bands={bands} setBands={setBands} />} />
        <Route path="/bands" element={<p>Bands page</p>} />
        <Route path="/bands/:bandsId" element={<p>Details page</p>} />
      </Routes>
    </MemoryRouter>
  );

describe("UpdateBandForm", () => {
  it("shows 'Band not found' for an unknown id", () => {
    renderForm([makeBand()], "unknown");
    expect(screen.getByText("Band not found")).toBeInTheDocument();
  });

  // This used to refuse the edit. An ingested band lives in our database, so the
  // form fills in with its data like any other.
  it("edits an ingested band like any other", () => {
    renderForm([makeIngestedBand()], "band-2");

    expect(screen.getByRole("heading", { name: "Edit Band: Cro-Mags" })).toBeInTheDocument();
    expect(screen.getByLabelText(/Band Name/i)).toHaveValue("Cro-Mags");
  });

  // Regression test: typing in the form used to mutate the objects held by the
  // `bands` state, so edits survived Cancel. The form must never touch them.
  it("does not modify the band in the bands state while typing", async () => {
    const user = userEvent.setup();
    const band = makeBand();
    renderForm([band], "band-1");

    await user.clear(screen.getByLabelText("Album title"));
    await user.type(screen.getByLabelText("Album title"), "Hacked");
    await user.clear(screen.getByLabelText("Member name"));
    await user.type(screen.getByLabelText("Member name"), "Hacked");

    expect(band.albums![0].title).toBe("Never Mind the Bollocks");
    expect(band.members![0].name).toBe("Johnny Rotten");
  });

  it("is pre-filled with the band data", () => {
    renderForm([makeBand()], "band-1");
    expect(screen.getByLabelText("Band Name *")).toHaveValue("Sex Pistols");
    expect(screen.getByLabelText("Country")).toHaveValue("GB");
    expect(screen.getByLabelText("Status")).toHaveValue("Split-up");
    expect(screen.getByLabelText(/Genres/)).toHaveValue("punk rock, proto-punk");
    expect(screen.getByLabelText("Album title")).toHaveValue("Never Mind the Bollocks");
    expect(screen.getByLabelText("Member name")).toHaveValue("Johnny Rotten");
  });

  it("saves the changes, updates the state and goes to the band page", async () => {
    const band = makeBand();
    // The server answers with the band it stored — that is what must land in the state
    const sent = captures("put", "/bands/band-1", { ...band, name: "The Sex Pistols" });
    const setBands = vi.fn();
    const user = userEvent.setup();
    renderForm([band], "band-1", setBands);

    const nameInput = screen.getByLabelText("Band Name *");
    await user.clear(nameInput);
    await user.type(nameInput, "The Sex Pistols");
    await user.click(screen.getByRole("button", { name: "Update Band" }));

    // The body that really went to /bands/band-1. The id travels in the URL, and
    // the provenance stays the server's business.
    expect(sent[0]).toEqual(expect.objectContaining({ name: "The Sex Pistols" }));
    expect(sent[0]).toEqual(
      expect.not.objectContaining({ id: expect.anything(), source: expect.anything() })
    );
    expect(sent[0]).not.toHaveProperty("createdBy"); // the author is the server's business too
    expect(await screen.findByText("Details page")).toBeInTheDocument();
    // setBands receives an updater: only the edited band changes
    const other = makeBand({ id: "band-2", name: "Crass" });
    const updated = setBands.mock.calls[0][0]([band, other]);
    expect(updated[0].name).toBe("The Sex Pistols");
    expect(updated[1]).toBe(other);
  });

  // Someone who opens /updateBand/:id by hand on a band that is not theirs: the
  // form shows, but the server refuses, and its sentence is what the user reads.
  it("shows the server's refusal when the band belongs to someone else", async () => {
    refuses("put", "/bands/band-1", "This band belongs to someone else.", httpError.Forbidden);
    vi.spyOn(console, "error").mockImplementation(() => {});
    const setBands = vi.fn();
    const user = userEvent.setup();
    renderForm([makeBand({ createdBy: "someone-else" })], "band-1", setBands);

    await user.click(screen.getByRole("button", { name: "Update Band" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("This band belongs to someone else.");
    expect(setBands).not.toHaveBeenCalled();
  });

  it("goes back to the band page on Cancel", async () => {
    const sent = captures("put", "/bands/band-1", makeBand());
    const user = userEvent.setup();
    renderForm([makeBand()], "band-1");

    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.getByText("Details page")).toBeInTheDocument();
    // Recorded, not assumed: an unhandled request fails the request, not the test.
    await waitFor(() => expect(sent).toHaveLength(0));
  });
});
