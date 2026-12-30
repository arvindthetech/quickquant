import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { buildShareText } from "../utils/scoreCardCanvas";
import ShareScoreModal from "./ShareScoreModal";

describe("ShareScoreModal", () => {
  const originalShare = navigator.share;
  const originalCanShare = navigator.canShare;
  const originalClipboard = navigator.clipboard;
  const originalToBlob = HTMLCanvasElement.prototype.toBlob;
  const originalToDataURL = HTMLCanvasElement.prototype.toDataURL;

  afterEach(() => {
    navigator.share = originalShare;
    navigator.canShare = originalCanShare;
    navigator.clipboard = originalClipboard;
    HTMLCanvasElement.prototype.toBlob = originalToBlob;
    HTMLCanvasElement.prototype.toDataURL = originalToDataURL;
    vi.restoreAllMocks();
  });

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

  test("renders exactly Share, Download, and Challenge Friends actions", () => {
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
          challengeUrl: "https://arvindthetech.github.io/quickquant/squares?challenge=abc",
        }}
      />
    );

    expect(screen.getByText("Share Your Score Card")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Share" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Download" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Challenge Friends to Beat You/i })
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Copy$/i })).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Show Rank & XP/i)).toBeChecked();

    fireEvent.click(screen.getByRole("button", { name: "Indigo" }));
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test("Challenge Friends shares both challenge text/link and PNG photo when Web Share supports files", async () => {
    const shareMock = vi.fn().mockResolvedValue(undefined);
    const canShareMock = vi.fn().mockReturnValue(true);
    navigator.share = shareMock;
    navigator.canShare = canShareMock;
    HTMLCanvasElement.prototype.toBlob = function toBlob(cb) {
      cb(new Blob(["png"], { type: "image/png" }));
    };

    const challengeUrl =
      "https://arvindthetech.github.io/quickquant/squares?challenge=xyz";
    render(
      <ShareScoreModal
        open
        onClose={vi.fn()}
        scoreData={{
          title: "Squares Practice",
          accuracy: 90,
          correct: 18,
          incorrect: 2,
          total: 20,
          elapsedSeconds: 34,
          bestStreak: 9,
          pace: "1.7",
          challengeUrl,
        }}
      />
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Challenge Friends to Beat You/i })
    );

    await waitFor(() => expect(shareMock).toHaveBeenCalledTimes(1));
    const payload = shareMock.mock.calls[0][0];
    expect(payload.title).toBe("QuickQuant Challenge");
    expect(payload.text).toContain(challengeUrl);
    expect(payload.text).toMatch(/think you can beat me/i);
    expect(payload.files).toHaveLength(1);
    expect(payload.files[0].type).toBe("image/png");
  });

  test("Challenge Friends copies text/link and downloads PNG on browsers without Web Share", async () => {
    navigator.share = undefined;
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    navigator.clipboard = { writeText: writeTextMock };
    HTMLCanvasElement.prototype.toBlob = function toBlob(cb) {
      cb(null);
    };
    HTMLCanvasElement.prototype.toDataURL = function toDataURL() {
      return "data:image/png;base64,abc";
    };
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    const challengeUrl =
      "https://arvindthetech.github.io/quickquant/squares?challenge=desk";
    render(
      <ShareScoreModal
        open
        onClose={vi.fn()}
        scoreData={{
          title: "Squares Practice",
          accuracy: 85,
          correct: 17,
          incorrect: 3,
          total: 20,
          elapsedSeconds: 40,
          bestStreak: 6,
          pace: "2.0",
          challengeUrl,
        }}
      />
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Challenge Friends to Beat You/i })
    );

    await waitFor(() => expect(writeTextMock).toHaveBeenCalledTimes(1));
    expect(writeTextMock.mock.calls[0][0]).toContain(challengeUrl);
    expect(clickSpy).toHaveBeenCalledTimes(1);
  });
});
