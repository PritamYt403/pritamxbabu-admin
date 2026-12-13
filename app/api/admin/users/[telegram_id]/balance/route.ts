
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { createClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

type Context = {
  params: Promise<{ telegram_id: string }>;
};

export async function POST(request: Request, context: Context) {
  try {
    const { user, role } = await requireAdmin();

    if (!["owner", "admin"].includes(role)) {
      return NextResponse.json(
        { error: "Permission denied." },
        { status: 403 }
      );
    }

    const { telegram_id } = await context.params;
    const body = await request.json();

    const action = body.action;
    const amount = Number(body.amount);
    const reason = String(body.reason || "").trim();

    if (!telegram_id || telegram_id.length > 30) {
      return NextResponse.json(
        { error: "Invalid Telegram ID." },
        { status: 400 }
      );
    }

    if (!["add", "deduct", "set"].includes(action)) {
      return NextResponse.json(
        { error: "Invalid action." },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(amount) ||
      amount < 0 ||
      amount > 10000000 ||
      (action !== "set" && amount <= 0)
    ) {
      return NextResponse.json(
        { error: "Invalid amount." },
        { status: 400 }
      );
    }

    if (!reason || reason.length > 200) {
      return NextResponse.json(
        { error: "A valid reason is required." },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Map admin action to database action
    const rpcAction = action === "deduct" ? "remove" : action;

    const { data, error } = await supabase.rpc(
      "admin_manage_user_balance",
      {
        p_telegram_id: telegram_id,
        p_action: rpcAction,
        p_amount: amount,
        p_reason: reason
      }
    );

    if (error) {
      console.error("BALANCE RPC ERROR:", error.message);

      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      result: data,
      admin_id: user.id
    });

  } catch (error) {
    console.error("BALANCE API ERROR:", error);

    return NextResponse.json(
      { error: "Unauthorized or server error." },
      { status: 401 }
    );
  }
}
