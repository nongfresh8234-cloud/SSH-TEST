export type PlayerReport = "win" | "lose" | "draw";
export type RoomStatus = "reporting" | "disputed" | "completed";
export type PayoutType = "bet_win" | "bet_refund";

export type RoomReportInput = {
  betAmount: number;
  creatorReport: PlayerReport;
  opponentReport: PlayerReport;
  creatorId: string;
  opponentId: string;
};

export type Payout = {
  userId: string;
  amount: number;
  type: PayoutType;
};

export type RoomReportResolution = {
  status: RoomStatus;
  winnerId: string | null;
  payouts: Payout[];
};

export function resolveRoomReport(input: RoomReportInput): RoomReportResolution {
  const { betAmount, creatorReport, opponentReport, creatorId, opponentId } = input;

  if (creatorReport === "draw" && opponentReport === "draw") {
    return {
      status: "completed",
      winnerId: null,
      payouts: [
        { userId: creatorId, amount: betAmount, type: "bet_refund" },
        { userId: opponentId, amount: betAmount, type: "bet_refund" },
      ],
    };
  }

  if (creatorReport === "win" && opponentReport === "lose") {
    return {
      status: "completed",
      winnerId: creatorId,
      payouts: [{ userId: creatorId, amount: betAmount * 2, type: "bet_win" }],
    };
  }

  if (creatorReport === "lose" && opponentReport === "win") {
    return {
      status: "completed",
      winnerId: opponentId,
      payouts: [{ userId: opponentId, amount: betAmount * 2, type: "bet_win" }],
    };
  }

  return {
    status: "disputed",
    winnerId: null,
    payouts: [],
  };
}
