"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { StatusBadge } from "./StatusBadge";

type Room = {
  id: string;
  betAmount: number;
  status: string;
  creatorId: string;
  opponentId?: string | null;
  winnerId?: string | null;
  creatorReport?: string | null;
  opponentReport?: string | null;
  creator: { id: string; username: string };
  opponent?: { id: string; username: string } | null;
  winner?: { id: string; username: string } | null;
};

export function RoomClient({ id }: { id: string }) {
  const [room, setRoom] = useState<Room | null>(null);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const loadRoom = useCallback(() => {
    fetch(`/api/rooms/${id}`)
      .then((response) => response.json())
      .then((data) => setRoom(data.room ?? null))
      .catch(() => setMessage("โหลดห้องไม่สำเร็จ"));
  }, [id]);

  useEffect(() => {
    loadRoom();
    const timer = window.setInterval(loadRoom, 4000);
    return () => window.clearInterval(timer);
  }, [id, loadRoom]);

  function action(path: string, body?: object) {
    setMessage("");
    startTransition(async () => {
      const response = await fetch(`/api/rooms/${id}/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await response.json();
      setMessage(response.ok ? "อัปเดตห้องแล้ว" : data.error ?? "ทำรายการไม่สำเร็จ");
      loadRoom();
    });
  }

  if (!room) {
    return <main className="shell"><p className="notice">Loading room...</p></main>;
  }

  return (
    <main className="shell">
      <section className="detail-panel">
        <div className="room-card-header">
          <StatusBadge status={room.status} />
          <strong>{room.betAmount.toLocaleString()} credits locked per player</strong>
        </div>
        <h1>{room.creator.username} vs {room.opponent?.username ?? "waiting..."}</h1>
        <div className="stats-grid">
          <div><span>Creator report</span><strong>{room.creatorReport ?? "-"}</strong></div>
          <div><span>Opponent report</span><strong>{room.opponentReport ?? "-"}</strong></div>
          <div><span>Winner</span><strong>{room.winner?.username ?? "-"}</strong></div>
        </div>
        <div className="action-row">
          {room.status === "waiting" ? (
            <>
              <button className="primary-button" disabled={pending} onClick={() => action("join")}>Join room</button>
              <button className="secondary-button" disabled={pending} onClick={() => action("cancel")}>Cancel</button>
            </>
          ) : null}
          {["matched", "playing", "reporting"].includes(room.status) ? (
            <>
              <button className="primary-button" disabled={pending} onClick={() => action("report", { report: "win" })}>Report win</button>
              <button className="secondary-button" disabled={pending} onClick={() => action("report", { report: "lose" })}>Report lose</button>
              <button className="secondary-button" disabled={pending} onClick={() => action("report", { report: "draw" })}>Report draw</button>
            </>
          ) : null}
        </div>
        {message ? <p className="notice">{message}</p> : null}
      </section>
    </main>
  );
}
