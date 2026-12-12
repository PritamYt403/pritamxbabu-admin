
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

  if (error || !admin || !["owner", "admin"].includes(admin.role)) {
    await supabase.auth.signOut();
    redirect("/login");
  }

  return {
    user,
    role: admin.role
  };
}
