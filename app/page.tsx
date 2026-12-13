
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-guard";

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
    <main style={{ padding: 30, maxWidth: 1200, margin: "auto" }}>
      <h1>
        PRITAM <span style={{ color: "#a855f7" }}>X BABU</span>
      </h1>

      <p className="muted">Store Administration Panel</p>

      <p style={{ color: "#4ade80" }}>● Authorized</p>
      <p className="muted">{user.email} · {role}</p>

      <h2 style={{ marginTop: 35 }}>Management</h2>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
        gap: 16,
      }}>
        {menus.map((menu) => (
          <Link href={menu.href} key={menu.name} className="admin-card">
            <div style={{ fontSize: 28 }}>{menu.icon}</div>
            <h3>{menu.name}</h3>
            <p className="muted">{menu.description}</p>
            <span style={{ color: "#a855f7" }}>Open →</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
