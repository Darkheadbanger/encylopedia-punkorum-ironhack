import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import BackButton from "./BackButton";

// Each page shows its name, so the test can see where the arrow led.
const renderAt = (entries: string[]) =>
  render(
    <MemoryRouter initialEntries={entries} initialIndex={entries.length - 1}>
      <BackButton />
      <Routes>
        <Route path="/" element={<p>Home page</p>} />
        <Route path="/bands" element={<p>Bands page</p>} />
        <Route path="/bands/:id" element={<p>Band page</p>} />
      </Routes>
    </MemoryRouter>
  );

describe("BackButton", () => {
  it("is hidden on the home page", () => {
    renderAt(["/"]);
    expect(screen.queryByRole("button", { name: /back/i })).not.toBeInTheDocument();
  });

  it("goes back to the previous page", async () => {
    const user = userEvent.setup();
    renderAt(["/bands", "/bands/1"]);

    await user.click(screen.getByRole("button", { name: /back/i }));

    expect(screen.getByText("Bands page")).toBeInTheDocument();
  });

  it("goes home when the visit started on this page", async () => {
    const user = userEvent.setup();
    renderAt(["/bands/1"]);

    await user.click(screen.getByRole("button", { name: /back/i }));

    expect(screen.getByText("Home page")).toBeInTheDocument();
  });
});
