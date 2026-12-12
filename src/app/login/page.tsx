
"use client";

import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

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

        <form onSubmit={(e) => {
          e.preventDefault();
          alert("Supabase authentication will be connected next.");
        }}>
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
            style={{ marginTop: "9px", marginBottom: "24px" }}
          />

          <button className="purple-button" type="submit" style={{ width: "100%" }}>
            Sign In →
          </button>
        </form>

        <p className="muted" style={{ textAlign: "center", fontSize: "12px", marginTop: "25px" }}>
          Secure Admin Access · 2026
        </p>
      </div>
    </main>
  );
}
