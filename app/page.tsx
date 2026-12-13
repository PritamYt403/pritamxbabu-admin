
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-guard";

const stats = [
  { title: "Total Users", value: "0", icon: "👥" },
  { title: "Total Balance", value: "₹0", icon: "💰" },
  { title: "Redeem Codes", value: "0", icon: "🎟️" },
  { title: "Transactions", value: "0", icon: "📊" },
];

const menus = [
  {
    name: "Users Management",
    description: "View and manage store users",
    href: "/users",
    icon: "👥",
  },
  {
    name: "Redeem Codes",
    description: "Create and manage redeem codes",
    href: "/redeem-codes",
    icon: "🎟️",
  },
  {
    name: "Activity History",
    description: "View recent store activities",
    href: "/activity",
    icon: "📋",
  },
];

export default async function Dashboard() {
  const { user, role } = await requireAdmin();

  return (
    <main style={{ padding: "30px", maxWidth: "1200px", margin: "auto" }}>
      <header style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "15px"
      }}>
        <div>
          <h1 style={{ fontSize: "28px", fontWeight: 800 }}>
            PRITAM <span style={{ color: "#a855f7" }}>X BABU</span>
          </h1>
          <p className="muted">Store Administration Panel</p>
        </div>

        <div>
          <span style={{ color: "#4ade80" }}>● Authorized</span>
          <p className="muted" style={{ fontSize: "12px" }}>
            {user.email} · {role}
          </p>
        </div>
      </header>

      <section style={{ marginTop: "35px" }}>
        <h2 style={{ fontSize: "23px" }}>Dashboard Overview</h2>
        <p className="muted">
          Welcome to your store management dashboard.
        </p>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: "16px",
          marginTop: "22px"
        }}>
          {stats.map((stat) => (
            <div className="admin-card" key={stat.title}>
              <div style={{ fontSize: "25px" }}>{stat.icon}</div>
              <p className="muted">{stat.title}</p>
              <h2 style={{ fontSize: "27px", margin: 0 }}>
                {stat.value}
              </h2>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginTop: "35px" }}>
        <h2 style={{ fontSize: "22px" }}>Management</h2>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "16px",
          marginTop: "18px"
        }}>
          {menus.map((menu) => (
            <Link
              href={menu.href}
              key={menu.name}
              className="admin-card"
            >
              <div style={{ fontSize: "28px" }}>{menu.icon}</div>
              <h3>{menu.name}</h3>
              <p className="muted">{menu.description}</p>
              <span style={{ color: "#a855f7" }}>Open →</span>
            </Link>
          ))}
        </div>
      </section>

      <footer className="muted" style={{
        marginTop: "50px",
        textAlign: "center"
      }}>
        PRITAM X BABU STORE © 2026
      </footer>
    </main>
  );
}
