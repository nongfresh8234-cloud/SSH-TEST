"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { RoomCard } from "./RoomCard";

type Room = {
  id: string;
  betAmount: number;
  status: string;
  creator: { username: string };
  opponent?: { username: string } | null;
  winner?: { username: string } | null;
  updatedAt: string;
};

export function LobbyClient() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [status, setStatus] = useState("waiting");
  const [betAmount, setBetAmount] = useState(100);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const filtered = useMemo(
    () => (status === "all" ? rooms : rooms.filter((room) => room.status === status)),
    [rooms, status],
  );

  function loadRooms() {
    fetch("/api/rooms")
      .then((response) => response.json())
      .then((data) => setRooms(data.rooms ?? []))
      .catch(() => setMessage("โหลดห้องไม่สำเร็จ"));
  }

  useEffect(() => {
    loadRooms();
    const timer = window.setInterval(loadRooms, 5000);
    return () => window.clearInterval(timer);
  }, []);

  function createRoom() {
    setMessage("");
    startTransition(async () => {
      const response = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ betAmount }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error ?? "สร้างห้องไม่สำเร็จ");
        return;
      }
      setMessage("สร้างห้องแล้ว เครดิตถูกล็อคไว้ใน escrow");
      loadRooms();
    });
  }

  return (
    <main className="shell">
      <section className="page-heading">
        <div>
          <h1>Lobby</h1>
          <p>เลือกห้องที่รอคู่แข่ง หรือสร้างห้องใหม่เพื่อเริ่มเดิมพัน eFootball</p>
        </div>
        <div className="create-room-panel">
          <input
            type="number"
            min={10}
            max={1000}
            value={betAmount}
            onChange={(event) => setBetAmount(Number(event.target.value))}
          />
          <button className="primary-button" onClick={createRoom} disabled={pending}>
            Create room
          </button>
        </div>
      </section>
      <div className="toolbar">
        {["waiting", "matched", "reporting", "disputed", "completed", "all"].map((item) => (
          <button
            className={status === item ? "tab active" : "tab"}
            key={item}
            onClick={() => setStatus(item)}
          >
            {item}
          </button>
        ))}
      </div>
      {message ? <p className="notice">{message}</p> : null}
      <section className="room-grid">
        {filtered.map((room) => (
          <RoomCard key={room.id} room={room} />
        ))}
      </section>
    </main>
  );
}
