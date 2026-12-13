
"use client";

import { useCallback, useEffect, useState } from "react";

type RedeemCode = {
  id: number;
  code: string;
  amount: number;
  status: string;
  expires_at: string | null;
  used_by: string | null;
  used_at: string | null;
  created_at: string;
};

async function parseResponse(response: Response) {
  const text = await response.text();

  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new Error(
      response.status === 404
        ? "API route not found. Check Vercel deployment."
        : "Invalid server response. Check deployment logs."
    );
  }
}

export default function RedeemCodesClient() {
  const [codes, setCodes] = useState<RedeemCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [code, setCode] = useState("");
  const [amount, setAmount] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadCodes = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/redeem-codes", {
        cache: "no-store",
      });

      const result = await parseResponse(response);

      if (!response.ok) {
        throw new Error(result.error || "Failed to load codes");
      }

      setCodes(result.codes || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCodes();
  }, [loadCodes]);

  async function createCode(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (saving) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/redeem-codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          amount: Number(amount),
          expires_at: expiresAt
            ? new Date(expiresAt).toISOString()
            : null,
        }),
      });

      const result = await parseResponse(response);

      if (!response.ok) {
        throw new Error(result.error || "Could not create code");
      }

      setMessage("Redeem code created successfully!");
      setCode("");
      setAmount("");
      setExpiresAt("");

      await loadCodes();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function disableCode(id: number) {
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/redeem-codes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "expired" }),
      });

      const result = await parseResponse(response);

      if (!response.ok) {
        throw new Error(result.error || "Could not disable code");
      }

      setMessage("Code disabled successfully.");
      await loadCodes();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  const total = codes.length;
  const active = codes.filter((c) => c.status === "active").length;
  const used = codes.filter((c) => c.status === "used").length;

  const card: React.CSSProperties = {
    background: "#15131e",
    border: "1px solid #292436",
    borderRadius: 14,
    padding: 20,
  };

  const input: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: 13,
    marginTop: 8,
    borderRadius: 9,
    border: "1px solid #393247",
    background: "#09090f",
    color: "white",
    outline: "none",
  };

  const button: React.CSSProperties = {
    border: 0,
    borderRadius: 8,
    padding: "10px 15px",
    cursor: "pointer",
    color: "white",
    background: "#7c3aed",
    fontWeight: 700,
  };

  function statusStyle(status: string): React.CSSProperties {
    if (status === "active") {
      return {
        color: "#4ade80",
        background: "#14532d44",
        border: "1px solid #166534",
      };
    }

    if (status === "used") {
      return {
        color: "#93c5fd",
        background: "#1e3a8a55",
        border: "1px solid #1d4ed8",
      };
    }

    return {
      color: "#fca5a5",
      background: "#7f1d1d44",
      border: "1px solid #991b1b",
    };
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "28px 16px",
        background: "#09090f",
        color: "white",
      }}
    >
      <div style={{ maxWidth: 1150, margin: "0 auto" }}>
        <a
          href="/"
          style={{ color: "#c084fc", textDecoration: "none" }}
        >
          ← Back to Dashboard
        </a>

        <h1 style={{ fontSize: 30, margin: "25px 0 5px" }}>
          Redeem Codes
        </h1>

        <p style={{ color: "#999", marginBottom: 25 }}>
          Create and manage redeem codes for your users.
        </p>

        {error && (
          <div style={{ ...card, color: "#f87171", marginBottom: 18 }}>
            {error}
          </div>
        )}

        {message && (
          <div style={{ ...card, color: "#4ade80", marginBottom: 18 }}>
            {message}
          </div>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
            gap: 15,
            marginBottom: 20,
          }}
        >
          <div style={card}>
            <p style={{ color: "#aaa" }}>Total Codes</p>
            <h2 style={{ color: "#c084fc", fontSize: 28 }}>{total}</h2>
          </div>

          <div style={card}>
            <p style={{ color: "#aaa" }}>Active Codes</p>
            <h2 style={{ color: "#4ade80", fontSize: 28 }}>{active}</h2>
          </div>

          <div style={card}>
            <p style={{ color: "#aaa" }}>Used Codes</p>
            <h2 style={{ color: "#60a5fa", fontSize: 28 }}>{used}</h2>
          </div>
        </div>

        <section style={{ ...card, marginBottom: 20 }}>
          <h2 style={{ fontSize: 20, margin: "0 0 6px" }}>
            ＋ Create New Code
          </h2>

          <p style={{ color: "#999", fontSize: 13, marginBottom: 20 }}>
            Create a code and set its points value and expiry.
          </p>

          <form onSubmit={createCode}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
                gap: 16,
              }}
            >
              <div>
                <label>Redeem Code</label>
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="Example: WELCOME100"
                  required
                  maxLength={50}
                  style={input}
                />
              </div>

              <div>
                <label>Amount (points)</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  required
                  style={input}
                />
              </div>

              <div>
                <label>Expiry Date (Optional)</label>
                <input
                  type="datetime-local"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  style={input}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              style={{
                ...button,
                marginTop: 20,
                opacity: saving ? 0.6 : 1,
              }}
            >
              {saving ? "Creating..." : "Create Redeem Code"}
            </button>
          </form>
        </section>

        <section style={card}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
              marginBottom: 18,
            }}
          >
            <div>
              <h2 style={{ fontSize: 20, margin: 0 }}>
                All Redeem Codes
              </h2>
              <p style={{ color: "#999", fontSize: 13 }}>
                View and manage all created codes.
              </p>
            </div>

            <button
              onClick={() => void loadCodes()}
              disabled={loading}
              style={{ ...button, background: "#292436" }}
            >
              {loading ? "Loading..." : "↻ Refresh"}
            </button>
          </div>

          {loading ? (
            <p style={{ color: "#aaa", textAlign: "center", padding: 30 }}>
              Loading codes...
            </p>
          ) : codes.length === 0 ? (
            <p style={{ color: "#aaa", textAlign: "center", padding: 30 }}>
              No redeem codes found.
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  minWidth: 850,
                  borderCollapse: "collapse",
                  textAlign: "left",
                }}
              >
                <thead>
                  <tr style={{ color: "#c084fc" }}>
                    {[
                      "Code",
                      "Amount",
                      "Status",
                      "Expires",
                      "Used By",
                      "Created",
                      "Action",
                    ].map((heading) => (
                      <th
                        key={heading}
                        style={{
                          padding: 13,
                          borderBottom: "1px solid #393247",
                        }}
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {codes.map((item) => (
                    <tr key={item.id}>
                      <td style={{ padding: 13, fontWeight: 700 }}>
                        <code>{item.code}</code>
                      </td>

                      <td style={{ padding: 13, color: "#4ade80" }}>
                        {Number(item.amount).toLocaleString("en-IN")}
                      </td>

                      <td style={{ padding: 13 }}>
                        <span
                          style={{
                            ...statusStyle(item.status),
                            padding: "5px 10px",
                            borderRadius: 20,
                            fontSize: 12,
                            fontWeight: 700,
                            textTransform: "capitalize",
                          }}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td style={{ padding: 13, color: "#aaa" }}>
                        {item.expires_at
                          ? new Date(item.expires_at).toLocaleString("en-IN")
                          : "Never"}
                      </td>

                      <td style={{ padding: 13 }}>
                        {item.used_by || "—"}
                      </td>

                      <td style={{ padding: 13, color: "#aaa" }}>
                        {new Date(item.created_at).toLocaleDateString("en-IN")}
                      </td>

                      <td style={{ padding: 13 }}>
                        {item.status === "active" ? (
                          <button
                            onClick={() => void disableCode(item.id)}
                            style={{
                              ...button,
                              background: "#3b1720",
                              color: "#fca5a5",
                              border: "1px solid #7f1d1d",
                            }}
                          >
                            Disable
                          </button>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
