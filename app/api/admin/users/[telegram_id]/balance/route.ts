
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

    if (!["add", "deduct", "set"].includes(action)) {
      return NextResponse.json(
        { error: "Invalid balance action." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(amount) || amount < 0 || amount > 10000000) {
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

    const { data: currentUser, error: fetchError } = await supabase
      .from("store_users")
      .select("telegram_id, balance")
      .eq("telegram_id", telegram_id)
      .single();

    if (fetchError || !currentUser) {
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      );
    }

    const before = Number(currentUser.balance || 0);

    let after = before;

    if (action === "add") after = before + amount;
    if (action === "deduct") after = before - amount;
    if (action === "set") after = amount;

    if (!Number.isFinite(after) || after < 0) {
      return NextResponse.json(
        { error: "Insufficient balance." },
        { status: 400 }
      );
    }

    const { data: updatedUser, error: updateError } = await supabase
      .from("store_users")
      .update({
        balance: after,
        updated_at: new Date().toISOString()
      })
      .eq("telegram_id", telegram_id)
      .eq("balance", before)
      .select("telegram_id, balance")
      .maybeSingle();

    if (updateError || !updatedUser) {
      return NextResponse.json(
        { error: "Balance update failed. Refresh and try again." },
        { status: 409 }
      );
    }

    const { error: transactionError } = await supabase
      .from("balance_transactions")
      .insert({
        user_id: telegram_id,
        transaction_type: action,
        amount,
        balance_before: before,
        balance_after: after,
        reason,
        admin_id: user.id
      });

    if (transactionError) {
      console.error("TRANSACTION LOG ERROR:", transactionError.message);

      await supabase
        .from("store_users")
        .update({ balance: before })
        .eq("telegram_id", telegram_id)
        .eq("balance", after);

      return NextResponse.json(
        { error: "Transaction log failed. Balance rollback attempted." },
        { status: 500 }
      );
    }

    const { error: logError } = await supabase
      .from("admin_logs")
      .insert({
        admin_id: user.id,
        action: `balance_${action}`,
        target_user_id: telegram_id,
        details: {
          amount,
          reason,
          balance_before: before,
          balance_after: after
        }
      });

    if (logError) {
      console.error("ADMIN LOG ERROR:", logError.message);
    }

    return NextResponse.json({
      success: true,
      balance_before: before,
      balance_after: after
    });
  } catch (error) {
    console.error("BALANCE API ERROR:", error);

    return NextResponse.json(
      { error: "Unauthorized or server error." },
      { status: 401 }
    );
  }
}
