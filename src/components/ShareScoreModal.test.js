import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { buildShareText } from "../utils/scoreCardCanvas";
import ShareScoreModal from "./ShareScoreModal";

describe("ShareScoreModal", () => {
  test("buildShareText formats daily sprint challenge link cleanly", () => {
    const text = buildShareText({
      title: "Daily Sprint",
      accuracy: 90,
      correct: 18,
      total: 20,
      pace: "2.4",
      isDaily: true,
      dailyDate: "2026-12-30",
    });

    expect(text).toContain("18/20 (90%)");
    expect(text).toContain("2.4s/Q");
    expect(text).toContain("Daily Sprint (2026-12-30)");
    expect(text).toContain("QuickQuant — Solve Fast. Score Big!");
  });

  test("renders theme switcher pills, Rank/XP toggle, and closes on Escape", () => {
    const onClose = vi.fn();
    render(
      <ShareScoreModal
        open
        onClose={onClose}
        scoreData={{
          title: "Squares Practice",
          accuracy: 95,
          correct: 19,
          incorrect: 1,
          total: 20,
          elapsedSeconds: 42,
          bestStreak: 12,
          pace: "2.1",
          showRankXp: true,
          rankLabel: "Challenger",
          xpEarned: 190,
        }}
      />
    );

    expect(screen.getByText("Share Your Score Card")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Paper" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Indigo" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Slate" })).toBeInTheDocument();
    expect(screen.getByLabelText(/Show Rank & XP/i)).toBeChecked();

    fireEvent.click(screen.getByRole("button", { name: "Indigo" }));
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
