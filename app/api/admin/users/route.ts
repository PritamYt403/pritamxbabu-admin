
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { createClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireAdmin();

    const supabase = await createClient();
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim() || "";

    let query = supabase
      .from("store_users")
      .select(
        "telegram_id, username, full_name, balance, created_at, updated_at, last_seen",
        { count: "exact" }
      )
      .order("created_at", { ascending: false })
      .limit(100);

    if (search) {
      const safeSearch = search.replace(/[,%()]/g, "");
      query = query.or(
        `telegram_id.eq.${safeSearch},username.ilike.%${safeSearch}%,full_name.ilike.%${safeSearch}%`
      );
    }

    const { data, error, count } = await query;

    if (error) {
      console.error("USERS API ERROR:", error.message);

      return NextResponse.json(
        { error: "Unable to fetch users." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      users: data ?? [],
      total: count ?? 0
    });
  } catch (error) {
    console.error("ADMIN USERS API ERROR:", error);

    return NextResponse.json(
      { error: "Unauthorized or server error." },
      { status: 401 }
    );
  }
}
