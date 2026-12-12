import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";

export async function requireAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: admin, error } = await supabase
    .from("admin_users")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error("ADMIN DATABASE ERROR:", error.message);
    throw new Error("Admin database check failed.");
  }

  if (!admin || !["owner", "admin"].includes(admin.role)) {
    console.error("ADMIN ACCESS DENIED");
    throw new Error("This account does not have admin access.");
  }

  return {
    user,
    role: admin.role
  };
}
