"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { StatusBadge } from "./StatusBadge";

type Stats = {
  users: number;
  rooms: number;
  disputedRooms: number;
  creditTotal: number;
  transactions: number;
};

type Room = {
  id: string;
  betAmount: number;
  status: string;
  creator: { username: string };
  opponent?: { username: string } | null;
};

export function AdminDashboardClient() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [pending, startTransition] = useTransition();

  function load() {
    Promise.all([
      fetch("/api/admin/stats").then((response) => response.json()),
      fetch("/api/rooms").then((response) => response.json()),
    ]).then(([statsData, roomData]) => {
      setStats(statsData);
      setRooms(roomData.rooms ?? []);
    });
  }

  useEffect(() => {
    load();
  }, []);

  function resolve(id: string, outcome: "creator" | "opponent" | "draw") {
    startTransition(async () => {
      await fetch(`/api/admin/rooms/${id}/resolve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ outcome }),
      });
      load();
    });
  }

  return (
    <main className="shell">
      <section className="page-heading">
        <div>
          <h1>Admin</h1>
          <p>ภาพรวมระบบและห้องที่ต้องตัดสิน</p>
        </div>
        <div className="action-row">
          <Link className="secondary-button" href="/admin/users">Users</Link>
          <Link className="secondary-button" href="/admin/transactions">Transactions</Link>
        </div>
      </section>
      <section className="stats-grid">
        <div><span>Users</span><strong>{stats?.users ?? "--"}</strong></div>
        <div><span>Rooms</span><strong>{stats?.rooms ?? "--"}</strong></div>
        <div><span>Disputed</span><strong>{stats?.disputedRooms ?? "--"}</strong></div>
        <div><span>Credits</span><strong>{stats?.creditTotal?.toLocaleString() ?? "--"}</strong></div>
      </section>
      <section className="table-panel">
        <h2>All rooms</h2>
        <table>
          <thead><tr><th>Players</th><th>Bet</th><th>Status</th><th>Resolve</th></tr></thead>
          <tbody>
            {rooms.map((room) => (
              <tr key={room.id}>
                <td>{room.creator.username} vs {room.opponent?.username ?? "-"}</td>
                <td>{room.betAmount.toLocaleString()}</td>
                <td><StatusBadge status={room.status} /></td>
                <td>
                  <div className="mini-actions">
                    <button disabled={pending} onClick={() => resolve(room.id, "creator")}>Creator</button>
                    <button disabled={pending} onClick={() => resolve(room.id, "opponent")}>Opponent</button>
                    <button disabled={pending} onClick={() => resolve(room.id, "draw")}>Draw</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}

interface AdminUser {
  id: string;
  username: string;
  role: string;
  credits: number;
  _count?: {
    createdRooms: number;
    joinedRooms: number;
    transactions: number;
  };
}

interface AdminTransaction {
  id: string;
  type: string;
  amount: number;
  note: string | null;
  createdAt: string;
  user: {
    username: string;
  };
}

export function AdminUsersClient() {
  const [users, setUsers] = useState<AdminUser[]>([]);

  useEffect(() => {
    fetch("/api/admin/users")
      .then((response) => response.json())
      .then((data) => setUsers(data.users ?? []));
  }, []);

  return (
    <main className="shell">
      <section className="page-heading"><div><h1>Users</h1><p>ผู้เล่นทั้งหมดและยอดเครดิต</p></div></section>
      <section className="table-panel">
        <table>
          <thead><tr><th>Username</th><th>Role</th><th>Credits</th><th>Rooms</th><th>Transactions</th></tr></thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.username}</td>
                <td>{user.role}</td>
                <td>{Number(user.credits).toLocaleString()}</td>
                <td>{(user._count?.createdRooms ?? 0) + (user._count?.joinedRooms ?? 0)}</td>
                <td>{user._count?.transactions ?? 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}

export function AdminTransactionsClient() {
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);

  useEffect(() => {
    fetch("/api/admin/transactions")
      .then((response) => response.json())
      .then((data) => setTransactions(data.transactions ?? []));
  }, []);

  return (
    <main className="shell">
      <section className="page-heading"><div><h1>Transactions</h1><p>หลักฐานเครดิตทั้งหมดในระบบ</p></div></section>
      <section className="table-panel">
        <table>
          <thead><tr><th>User</th><th>Type</th><th>Amount</th><th>Note</th><th>Date</th></tr></thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx.id}>
                <td>{tx.user?.username}</td>
                <td>{tx.type}</td>
                <td>{Number(tx.amount).toLocaleString()}</td>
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
