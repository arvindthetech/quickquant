import {
  buildChallengeUrl,
  compareChallengeResult,
  decodeChallenge,
  encodeChallenge,
} from "./challengeLink";

describe("challengeLink", () => {
  test("encodeChallenge and decodeChallenge round-trip cleanly", () => {
    const token = encodeChallenge({
      seed: "qq9f3a",
      difficulty: "medium",
      count: 20,
      senderName: "Arvind Kumar",
      correct: 18,
      total: 20,
      elapsedSeconds: 34,
      range: { start: 2, end: 12 },
    });

    const decoded = decodeChallenge(token);
    expect(decoded).toEqual({
      seed: "qq9f3a",
      difficulty: "medium",
      count: 20,
      senderName: "Arvind",
      correct: 18,
      total: 20,
      elapsedSeconds: 34,
      mode: "",
      range: { start: 2, end: 12 },
    });
  });

  test("decodeChallenge rejects malformed tokens safely", () => {
    expect(decodeChallenge("")).toBeNull();
    expect(decodeChallenge("not-valid-base64!!!")).toBeNull();
    expect(decodeChallenge("a".repeat(500))).toBeNull();
  });

  test("buildChallengeUrl includes /quickquant prefix and challenge query param", () => {
    const url = buildChallengeUrl("/squares", {
      seed: "seed1",
      difficulty: "easy",
      count: 10,
      senderName: "Priya",
      correct: 9,
      total: 10,
      elapsedSeconds: 22,
    });
    expect(url).toContain("/quickquant/squares?challenge=");
  });

  test("compareChallengeResult breaks ties by accuracy then elapsed time", () => {
    expect(
      compareChallengeResult({
        friend: { senderName: "Riya", correct: 15, total: 20, elapsedSeconds: 40 },
        mine: { correct: 17, total: 20, elapsedSeconds: 55 },
      }).outcome
    ).toBe("win");

    expect(
      compareChallengeResult({
        friend: { senderName: "Riya", correct: 15, total: 20, elapsedSeconds: 35 },
        mine: { correct: 15, total: 20, elapsedSeconds: 42 },
      }).outcome
    ).toBe("loss");

    expect(
      compareChallengeResult({
        friend: { senderName: "Riya", correct: 15, total: 20, elapsedSeconds: 40 },
        mine: { correct: 15, total: 20, elapsedSeconds: 40 },
      }).outcome
    ).toBe("tie");
  });
});
