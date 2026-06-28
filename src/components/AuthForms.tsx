"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(formData: FormData) {
    setError("");
    startTransition(async () => {
      const result = await signIn("credentials", {
        username: String(formData.get("username") ?? ""),
        password: String(formData.get("password") ?? ""),
        redirect: false,
      });

      if (result?.ok) {
        router.push("/lobby");
        router.refresh();
      } else {
        setError("Username หรือ password ไม่ถูกต้อง");
      }
    });
  }

  return (
    <form action={submit} className="auth-card">
      <h1>Login</h1>
      <p>เข้าสู่ระบบเพื่อสร้างห้อง เดิมพัน และจัดการเครดิต</p>
      <label>
        Username
        <input name="username" autoComplete="username" required minLength={3} />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      <button className="primary-button" disabled={pending}>
        {pending ? "Signing in..." : "Login"}
      </button>
      <Link className="subtle-link" href="/register">
        สมัครสมาชิกใหม่
      </Link>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(formData: FormData) {
    setMessage("");
    startTransition(async () => {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formData.get("username"),
          password: formData.get("password"),
          confirmPassword: formData.get("confirmPassword"),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        setMessage(data.error ?? "สมัครไม่สำเร็จ");
        return;
      }

      await signIn("credentials", {
        username: String(formData.get("username") ?? ""),
        password: String(formData.get("password") ?? ""),
        redirect: false,
      });
      router.push("/lobby");
      router.refresh();
    });
  }

  return (
    <form action={submit} className="auth-card">
      <h1>Register</h1>
      <p>สร้างบัญชีผู้เล่น เครดิตเริ่มต้นเป็น 0 และเติมได้จากหน้า Profile</p>
      <label>
        Username
        <input name="username" autoComplete="username" required minLength={3} />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="new-password" required minLength={6} />
      </label>
      <label>
        Confirm password
        <input name="confirmPassword" type="password" autoComplete="new-password" required />
      </label>
      {message ? <p className="form-error">{message}</p> : null}
      <button className="primary-button" disabled={pending}>
        {pending ? "Creating..." : "Create account"}
      </button>
      <Link className="subtle-link" href="/login">
        มีบัญชีแล้ว Login
      </Link>
    </form>
  );
}
