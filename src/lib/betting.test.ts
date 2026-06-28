import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resolveRoomReport } from "./betting";

describe("resolveRoomReport", () => {
  it("completes a creator win when both players agree", () => {
    const result = resolveRoomReport({
      betAmount: 100,
      creatorReport: "win",
      opponentReport: "lose",
      creatorId: "creator",
      opponentId: "opponent",
    });

    assert.equal(result.status, "completed");
    assert.equal(result.winnerId, "creator");
    assert.deepEqual(result.payouts, [
      { userId: "creator", amount: 200, type: "bet_win" },
    ]);
  });

  it("refunds both players when both report draw", () => {
    const result = resolveRoomReport({
      betAmount: 50,
      creatorReport: "draw",
      opponentReport: "draw",
      creatorId: "creator",
      opponentId: "opponent",
    });

    assert.equal(result.status, "completed");
    assert.equal(result.winnerId, null);
    assert.deepEqual(result.payouts, [
      { userId: "creator", amount: 50, type: "bet_refund" },
      { userId: "opponent", amount: 50, type: "bet_refund" },
    ]);
  });

  it("marks the room disputed when reports conflict", () => {
    const result = resolveRoomReport({
      betAmount: 25,
      creatorReport: "win",
      opponentReport: "win",
      creatorId: "creator",
      opponentId: "opponent",
    });

    assert.equal(result.status, "disputed");
    assert.equal(result.winnerId, null);
    assert.deepEqual(result.payouts, []);
  });
});
