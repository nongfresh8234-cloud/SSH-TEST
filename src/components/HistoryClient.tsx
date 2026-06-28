"use client";

import { useEffect, useState } from "react";
import { StatusBadge } from "./StatusBadge";

type HistoryData = {
  rooms: Array<{
    id: string;
    betAmount: number;
    status: string;
    creator: { username: string };
    opponent?: { username: string } | null;
    winner?: { username: string } | null;
  }>;
  transactions: Array<{
    id: string;
    type: string;
    amount: number;
    note?: string | null;
    createdAt: string;
  }>;
};

export function HistoryClient() {
  const [data, setData] = useState<HistoryData>({ rooms: [], transactions: [] });

  useEffect(() => {
    fetch("/api/history")
      .then((response) => response.json())
      .then((payload) => setData({ rooms: payload.rooms ?? [], transactions: payload.transactions ?? [] }))
      .catch(() => setData({ rooms: [], transactions: [] }));
  }, []);

  return (
    <main className="shell">
      <section className="page-heading">
        <div>
          <h1>History</h1>
          <p>หลักฐานห้องเดิมพันและรายการเครดิตย้อนหลัง</p>
        </div>
      </section>
      <section className="table-panel">
        <h2>Betting rooms</h2>
        <table>
          <thead><tr><th>Players</th><th>Bet</th><th>Status</th><th>Winner</th></tr></thead>
          <tbody>
            {data.rooms.map((room) => (
              <tr key={room.id}>
                <td>{room.creator.username} vs {room.opponent?.username ?? "-"}</td>
                <td>{room.betAmount.toLocaleString()}</td>
                <td><StatusBadge status={room.status} /></td>
                <td>{room.winner?.username ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="table-panel">
        <h2>Transactions</h2>
        <table>
          <thead><tr><th>Type</th><th>Amount</th><th>Note</th><th>Date</th></tr></thead>
          <tbody>
            {data.transactions.map((tx) => (
              <tr key={tx.id}>
                <td>{tx.type}</td>
                <td>{tx.amount.toLocaleString()}</td>
                <td>{tx.note ?? "-"}</td>
                <td>{new Date(tx.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
