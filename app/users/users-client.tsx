
"use client";

import { useCallback, useEffect, useState } from "react";

type StoreUser = {
  telegram_id: string;
  username: string | null;
  full_name: string | null;
  balance: number | null;
  created_at: string | null;
  last_seen: string | null;
};

type Action = "add" | "deduct" | "set";

export default function UsersClient() {
  const [users, setUsers] = useState<StoreUser[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selected, setSelected] = useState<StoreUser | null>(null);
  const [action, setAction] = useState<Action>("add");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const loadUsers = useCallback(async (term = "") => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/users?search=${encodeURIComponent(term)}`,
        { cache: "no-store" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to load users.");
      }

      setUsers(result.users || []);
      setTotal(result.total || 0);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers(search);
    }, 350);

    return () => clearTimeout(timer);
  }, [search, loadUsers]);

  async function submitBalance(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!selected) return;

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(selected.telegram_id)}/balance`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action,
            amount: Number(amount),
            reason
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Balance update failed.");
      }

      setMessage(
        `Success! New balance: ₹${Number(
          result.result?.balance_after
        ).toLocaleString("en-IN")}`
      );

      setAmount("");
      setReason("");
      await loadUsers(search);

      setSelected(null);
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  const card: React.CSSProperties = {
    background: "#15131e",
    border: "1px solid #292436",
    borderRadius: 14,
    padding: 20
  };

  const button: React.CSSProperties = {
    border: 0,
    borderRadius: 8,
    padding: "9px 13px",
    cursor: "pointer",
    color: "white",
    background: "#7c3aed",
    fontWeight: 700
  };

  return (
    <main style={{
      minHeight: "100vh",
      padding: "28px 16px",
      background: "#09090f",
      color: "white"
    }}>
      <div style={{ maxWidth: 1150, margin: "0 auto" }}>
        <a href="/" style={{
          color: "#c084fc",
          textDecoration: "none"
        }}>
          ← Back to Dashboard
        </a>

        <h1 style={{ fontSize: 30, margin: "25px 0 5px" }}>
          Users Management
        </h1>

        <p style={{ color: "#999", marginBottom: 25 }}>
          Manage Telegram users and their balances.
        </p>

        {message && (
          <div style={{
            ...card,
            marginBottom: 18,
            color: "#4ade80"
          }}>
            {message}
          </div>
        )}

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
          gap: 15,
          marginBottom: 20
        }}>
          <div style={card}>
            <p style={{ color: "#aaa" }}>Total Users</p>
            <h2 style={{ color: "#c084fc", fontSize: 28 }}>
              {total}
            </h2>
          </div>

          <div style={card}>
            <p style={{ color: "#aaa" }}>Loaded Users Balance</p>
            <h2 style={{ color: "#4ade80", fontSize: 28 }}>
              ₹{users.reduce(
                (sum, u) => sum + Number(u.balance || 0), 0
              ).toLocaleString("en-IN")}
            </h2>
          </div>
        </div>

        <section style={card}>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Telegram ID, username or name..."
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: 13,
              borderRadius: 9,
              border: "1px solid #393247",
              background: "#09090f",
              color: "white",
              marginBottom: 20
            }}
          />

          {loading ? (
            <p style={{ color: "#aaa" }}>Loading users...</p>
          ) : error ? (
            <p style={{ color: "#f87171" }}>{error}</p>
          ) : users.length === 0 ? (
            <p style={{ color: "#aaa" }}>No users found.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{
                width: "100%",
                minWidth: 750,
                borderCollapse: "collapse",
                textAlign: "left"
              }}>
                <thead>
                  <tr style={{ color: "#c084fc" }}>
                    {["Telegram ID", "User", "Balance", "Last Seen", "Action"].map(
                      (heading) => (
                        <th key={heading} style={{
                          padding: 13,
                          borderBottom: "1px solid #393247"
                        }}>
                          {heading}
                        </th>
                      )
                    )}
                  </tr>
                </thead>

                <tbody>
                  {users.map((u) => (
                    <tr key={u.telegram_id}>
                      <td style={{ padding: 13 }}>
                        {u.telegram_id}
                      </td>

                      <td style={{ padding: 13 }}>
                        <strong>{u.full_name || "Unknown"}</strong>
                        <p style={{
                          color: "#999",
                          fontSize: 12,
                          margin: "4px 0"
                        }}>
                          @{u.username || "no_username"}
                        </p>
                      </td>

                      <td style={{
                        padding: 13,
                        color: "#4ade80",
                        fontWeight: 700
                      }}>
                        ₹{Number(u.balance || 0).toLocaleString("en-IN")}
                      </td>

                      <td style={{ padding: 13, color: "#aaa" }}>
                        {u.last_seen
                          ? new Date(u.last_seen).toLocaleString("en-IN")
                          : "Never"}
                      </td>

                      <td style={{ padding: 13 }}>
                        <button
                          style={button}
                          onClick={() => {
                            setSelected(u);
                            setMessage("");
                          }}
                        >
                          Manage Balance
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selected && (
          <div style={{
            position: "fixed",
            inset: 0,
            zIndex: 20,
            background: "#000b",
            display: "grid",
            placeItems: "center",
            padding: 16
          }}>
            <section style={{
              ...card,
              width: "100%",
              maxWidth: 430,
              boxSizing: "border-box"
            }}>
              <h2>Manage Balance</h2>

              <p style={{ color: "#aaa" }}>
                {selected.full_name || "Unknown"} · ID: {selected.telegram_id}
              </p>

              <p style={{ color: "#4ade80", fontWeight: 700 }}>
                Current Balance: ₹{Number(
                  selected.balance || 0
                ).toLocaleString("en-IN")}
              </p>

              <form onSubmit={submitBalance}>
                <label>Action</label>

                <select
                  value={action}
                  onChange={(e) => setAction(e.target.value as Action)}
                  style={{
                    display: "block",
                    width: "100%",
                    padding: 12,
                    margin: "8px 0 16px",
                    background: "#09090f",
                    color: "white",
                    border: "1px solid #393247",
                    borderRadius: 8
                  }}
                >
                  <option value="add">Add Balance</option>
                  <option value="deduct">Deduct Balance</option>
                  <option value="set">Set Balance</option>
                </select>

                <label>Amount (₹)</label>
                <input
                  type="number"
                  min={action === "set" ? "0" : "0.01"}
                  max="10000000"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  style={{
                    display: "block",
                    width: "100%",
                    boxSizing: "border-box",
                    padding: 12,
                    margin: "8px 0 16px",
                    background: "#09090f",
                    color: "white",
                    border: "1px solid #393247",
                    borderRadius: 8
                  }}
                />

                <label>Reason</label>
                <input
                  required
                  maxLength={200}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter reason"
                  style={{
                    display: "block",
                    width: "100%",
                    boxSizing: "border-box",
                    padding: 12,
                    margin: "8px 0 18px",
                    background: "#09090f",
                    color: "white",
                    border: "1px solid #393247",
                    borderRadius: 8
                  }}
                />

                <div style={{
                  display: "flex",
                  gap: 10,
                  justifyContent: "flex-end"
                }}>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    style={{
                      ...button,
                      background: "#393247"
                    }}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    style={{
                      ...button,
                      opacity: saving ? 0.6 : 1
                    }}
                  >
                    {saving ? "Saving..." : "Submit"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
