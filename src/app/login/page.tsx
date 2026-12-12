
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.replace("/");
    router.refresh();
  }

  return (
    <main style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px"
    }}>
      <div className="admin-card" style={{ width: "100%", maxWidth: "420px" }}>
        <div style={{ textAlign: "center", marginBottom: "30px" }}>
          <div style={{ fontSize: "38px" }}>🔐</div>
          <h1 style={{ fontSize: "27px" }}>
            PRITAM <span style={{ color: "#a855f7" }}>X BABU</span>
          </h1>
          <p className="muted">Admin Panel Login</p>
        </div>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>
          <input
            className="admin-input"
            type="email"
            placeholder="Enter admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ marginTop: "9px", marginBottom: "20px" }}
          />

          <label>Password</label>
          <input
            className="admin-input"
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ marginTop: "9px", marginBottom: "20px" }}
          />

          {error && (
            <p style={{ color: "#f87171", fontSize: "13px" }}>
              {error}
            </p>
          )}

          <button
            className="purple-button"
            type="submit"
            disabled={loading}
            style={{ width: "100%", opacity: loading ? 0.7 : 1 }}
          >
            {loading ? "Signing in..." : "Sign In →"}
          </button>
        </form>

        <p className="muted" style={{
          textAlign: "center",
          fontSize: "12px",
          marginTop: "25px"
        }}>
          Secure Admin Access
        </p>
      </div>
    </main>
  );
}
