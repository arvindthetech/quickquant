import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import SignInPromptModal from "./SignInPromptModal";

const AuthSpy = () => {
  const location = useLocation();
  return (
    <div>
      Auth Page from={location.state?.from} xp={location.state?.unclaimedXp}
    </div>
  );
};

describe("SignInPromptModal", () => {
  test("renders playful unsaved XP copy and redirects to /auth with state", () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter initialEntries={["/squares"]}>
        <Routes>
          <Route
            path="/squares"
            element={
              <SignInPromptModal open onClose={onClose} xp={45} context="xp" />
            }
          />
          <Route path="/auth" element={<AuthSpy />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText(/\+45 XP waiting to be saved/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Save \+45 XP/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/Auth Page from=\/squares xp=45/i)).toBeInTheDocument();
  });

  test("closes on Escape and Maybe later click", () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <SignInPromptModal open onClose={onClose} context="home" />
      </MemoryRouter>
    );

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: /Maybe later/i }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
