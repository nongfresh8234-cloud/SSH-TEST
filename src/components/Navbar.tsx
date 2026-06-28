"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useState } from "react";

export function Navbar() {
  const { data: session, status } = useSession();
  const [credits, setCredits] = useState<number | null>(null);

  useEffect(() => {
    if (status !== "authenticated") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCredits(null);
      return;
    }

    fetch("/api/credits/balance")
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => setCredits(typeof data?.credits === "number" ? data.credits : null))
      .catch(() => setCredits(null));
  }, [status]);

  return (
    <header className="topbar">
      <Link className="brand" href="/lobby">
        PES Middleman
      </Link>
      <nav className="navlinks">
        {session ? (
          <>
            <Link href="/lobby">Lobby</Link>
            <Link href="/profile">Profile</Link>
            <Link href="/history">History</Link>
            {session.user.role === "admin" ? <Link href="/admin">Admin</Link> : null}
          </>
        ) : (
          <>
            <Link href="/login">Login</Link>
            <Link href="/register">Register</Link>
          </>
        )}
      </nav>
      <div className="account-chip">
        {session ? (
          <>
            <span>{session.user.name}</span>
            <strong>{credits === null ? "--" : credits.toLocaleString()} cr</strong>
            <button className="icon-button" onClick={() => signOut({ callbackUrl: "/login" })}>
              Sign out
            </button>
          </>
        ) : (
          <span>24h eFootball escrow</span>
        )}
      </div>
    </header>
  );
}
