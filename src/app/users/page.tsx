
import { requireAdmin } from "@/lib/admin-guard";
import { createClient } from "@/lib/supabase-server";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  await requireAdmin();

  const supabase = await createClient();

  const { data: users, error } = await supabase
    .from("store_users")
    .select(
      "telegram_id, username, full_name, balance, created_at, updated_at, last_seen"
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("USERS FETCH ERROR:", error.message);
  }

  const userList = users ?? [];

  return (
    <main style={{
      minHeight: "100vh",
      padding: "30px 20px",
      background: "#09090f",
      color: "#fff"
    }}>
      <div style={{
        maxWidth: "1100px",
        margin: "0 auto"
      }}>
        <Link href="/" style={{
          color: "#a855f7",
          textDecoration: "none"
        }}>
          ← Back to Dashboard
        </Link>

        <div style={{ marginTop: "30px", marginBottom: "25px" }}>
          <h1 style={{ fontSize: "30px", fontWeight: 800 }}>
            Users Management
          </h1>
          <p style={{ color: "#999" }}>
            Manage and monitor your Telegram bot users.
          </p>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "15px",
          marginBottom: "25px"
        }}>
          <div className="admin-card">
            <p style={{ color: "#aaa" }}>Total Users</p>
            <h2 style={{ fontSize: "28px", color: "#c084fc" }}>
              {userList.length}
            </h2>
          </div>

          <div className="admin-card">
            <p style={{ color: "#aaa" }}>Total Balance</p>
            <h2 style={{ fontSize: "28px", color: "#4ade80" }}>
              {userList.reduce(
                (sum, user) => sum + Number(user.balance || 0),
                0
              ).toLocaleString("en-IN")}
            </h2>
          </div>
        </div>

        <div className="admin-card" style={{ overflowX: "auto" }}>
          <h2 style={{ marginBottom: "20px" }}>All Users</h2>

          {error ? (
            <p style={{ color: "#f87171" }}>
              Unable to load users. Check database permissions.
            </p>
          ) : userList.length === 0 ? (
            <p style={{ color: "#999" }}>
              No users found yet.
            </p>
          ) : (
            <table style={{
              width: "100%",
              minWidth: "750px",
              borderCollapse: "collapse",
              textAlign: "left"
            }}>
              <thead>
                <tr style={{ color: "#c084fc" }}>
                  <th style={{ padding: "13px" }}>Telegram ID</th>
                  <th style={{ padding: "13px" }}>User</th>
                  <th style={{ padding: "13px" }}>Balance</th>
                  <th style={{ padding: "13px" }}>Last Seen</th>
                  <th style={{ padding: "13px" }}>Joined</th>
                </tr>
              </thead>

              <tbody>
                {userList.map((user) => (
                  <tr
                    key={user.telegram_id}
                    style={{ borderTop: "1px solid #292436" }}
                  >
                    <td style={{ padding: "13px" }}>
                      {user.telegram_id}
                    </td>

                    <td style={{ padding: "13px" }}>
                      <strong>{user.full_name || "Unknown"}</strong>
                      <p style={{
                        color: "#999",
                        fontSize: "12px",
                        margin: "4px 0"
                      }}>
                        @{user.username || "no_username"}
                      </p>
                    </td>

                    <td style={{
                      padding: "13px",
                      color: "#4ade80",
                      fontWeight: 700
                    }}>
                      {Number(user.balance || 0).toLocaleString("en-IN")}
                    </td>

                    <td style={{ padding: "13px", color: "#aaa" }}>
                      {user.last_seen
                        ? new Date(user.last_seen).toLocaleString("en-IN")
                        : "Never"}
                    </td>

                    <td style={{ padding: "13px", color: "#aaa" }}>
                      {user.created_at
                        ? new Date(user.created_at).toLocaleDateString("en-IN")
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </main>
  );
}
