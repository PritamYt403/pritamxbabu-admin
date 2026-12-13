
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
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to load redeem codes");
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

      const result = await response.json();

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

  async function changeStatus(id: number, status: string) {
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/redeem-codes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not update code");
      }

      setMessage("Code status updated.");
      await loadCodes();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  const activeCount = codes.filter((item) => item.status === "active").length;
  const usedCount = codes.filter((item) => item.status === "used").length;

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Redeem Codes</h1>
        <p className="mt-1 text-sm text-gray-500">
          Create and manage codes for your users.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Codes</p>
          <p className="mt-2 text-2xl font-bold">{codes.length}</p>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Active Codes</p>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {activeCount}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Used Codes</p>
          <p className="mt-2 text-2xl font-bold text-blue-600">
            {usedCount}
          </p>
        </div>
      </div>

      <section className="rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Create New Code</h2>

        <form onSubmit={createCode} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Redeem Code</label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Example: WELCOME100"
              required
              maxLength={50}
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Amount</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              required
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Expiry Date (Optional)
            </label>
            <input
              type="datetime-local"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? "Creating..." : "Create Redeem Code"}
          </button>
        </form>
      </section>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {message && (
        <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {message}
        </p>
      )}

      <section className="rounded-xl border bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">All Redeem Codes</h2>
          <button
            onClick={loadCodes}
            className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="py-8 text-center text-gray-500">Loading codes...</p>
        ) : codes.length === 0 ? (
          <p className="py-8 text-center text-gray-500">
            No redeem codes found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead>
                <tr className="border-b text-gray-500">
                  <th className="p-3">Code</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Expires</th>
                  <th className="p-3">Used By</th>
                  <th className="p-3">Created</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {codes.map((item) => (
                  <tr key={item.id} className="border-b last:border-0">
                    <td className="p-3 font-semibold">{item.code}</td>
                    <td className="p-3">₹{Number(item.amount).toFixed(2)}</td>
                    <td className="p-3">
                      <span className="rounded-full bg-gray-100 px-2 py-1 text-xs">
                        {item.status}
                      </span>
                    </td>
                    <td className="p-3">
                      {item.expires_at
                        ? new Date(item.expires_at).toLocaleString()
                        : "Never"}
                    </td>
                    <td className="p-3">{item.used_by || "—"}</td>
                    <td className="p-3">
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-3">
                      {item.status === "active" && (
                        <button
                          onClick={() => changeStatus(item.id, "expired")}
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50"
                        >
                          Disable
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
