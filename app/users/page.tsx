
import { requireAdmin } from "@/lib/admin-guard";
import UsersClient from "./users-client";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  await requireAdmin();

  return <UsersClient />;
}
