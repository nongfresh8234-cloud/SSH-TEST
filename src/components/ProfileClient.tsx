"use client";

import { useEffect, useState, useTransition } from "react";

type Balance = { username: string; role: string; credits: number };

export function ProfileClient() {
  const [balance, setBalance] = useState<Balance | null>(null);
  const [amount, setAmount] = useState(500);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function loadBalance() {
    fetch("/api/credits/balance")
      .then((response) => response.json())
      .then((data) => setBalance(data))
      .catch(() => setMessage("โหลดเครดิตไม่สำเร็จ"));
  }

  useEffect(() => {
    loadBalance();
  }, []);

  function topup() {
    setMessage("");
    startTransition(async () => {
      const response = await fetch("/api/credits/topup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });
      const data = await response.json();
      setMessage(response.ok ? "เติมเครดิตสำเร็จ" : data.error ?? "เติมเครดิตไม่สำเร็จ");
      loadBalance();
    });
  }

  return (
    <main className="shell">
      <section className="page-heading">
        <div>
          <h1>Profile</h1>
          <p>ยอดเครดิตและระบบเติมเครดิตเบื้องต้น</p>
        </div>
      </section>
      <section className="detail-panel">
        <div className="stats-grid">
          <div><span>Username</span><strong>{balance?.username ?? "-"}</strong></div>
          <div><span>Role</span><strong>{balance?.role ?? "-"}</strong></div>
          <div><span>Credits</span><strong>{balance?.credits?.toLocaleString() ?? "--"} cr</strong></div>
        </div>
        <div className="create-room-panel">
          <input type="number" min={1} value={amount} onChange={(event) => setAmount(Number(event.target.value))} />
          <button className="primary-button" onClick={topup} disabled={pending}>Top up</button>
        </div>
        {message ? <p className="notice">{message}</p> : null}
      </section>
    </main>
  );
}
