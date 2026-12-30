import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import apiClient from "../api/client";
import Leaderboard from "./Leaderboard";

vi.mock("../api/client", () => ({
  default: {
    get: vi.fn(),
  },
}));

describe("Leaderboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("gates Leaderboard behind sign-in for guests", () => {
    render(
      <AuthProvider value={{ user: null, authLoading: false }}>
        <MemoryRouter>
          <Leaderboard />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText(/Members-Only/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Sign In \/ Sign Up Free/i })
    ).toBeInTheDocument();
    expect(apiClient.get).not.toHaveBeenCalled();
  });

  test("fetches Weekly XP and Daily Sprint rankings for signed-in users", async () => {
    apiClient.get.mockResolvedValueOnce({
      data: {
        resetLabel: "Resets Monday 00:00 IST",
        totalParticipants: 2,
        entries: [
          {
            rank: 1,
            displayName: "Arvind",
            avatar: "male1",
            targetExam: "SSC CGL",
            isMe: true,
            weeklyXp: 420,
            runs: 4,
            accuracy: 92,
          },
        ],
        myRank: {
          rank: 1,
          displayName: "Arvind",
          avatar: "male1",
          isMe: true,
          weeklyXp: 420,
          runs: 4,
          accuracy: 92,
        },
      },
    });

    apiClient.get.mockResolvedValueOnce({
      data: {
        resetLabel: "Resets daily 00:00 IST · First attempt counts",
        totalParticipants: 1,
        entries: [
          {
            rank: 1,
            displayName: "Priya",
            avatar: "female1",
            targetExam: "Banking",
            isMe: false,
            correct: 22,
            total: 25,
            accuracy: 88,
            elapsedSeconds: 120,
          },
        ],
        myRank: null,
      },
    });

    render(
      <AuthProvider value={{ user: { name: "Arvind" }, authLoading: false }}>
        <MemoryRouter>
          <Leaderboard />
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() =>
      expect(screen.getByText("420 XP", { selector: ".leaderboard-my-card *" })).toBeInTheDocument()
    );
    expect(apiClient.get).toHaveBeenCalledWith("/api/leaderboard/weekly");

    fireEvent.click(screen.getByRole("tab", { name: /Daily Sprint/i }));
    await waitFor(() =>
      expect(screen.getByText("Priya")).toBeInTheDocument()
    );
    expect(apiClient.get).toHaveBeenCalledWith("/api/leaderboard/daily");
    expect(screen.getByText("22/25")).toBeInTheDocument();
  });
});
