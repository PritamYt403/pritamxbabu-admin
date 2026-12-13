
import { NextRequest, NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { requireAdmin } from "../../../../src/lib/admin-guard";

export const dynamic = "force-dynamic";

function getAdminSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error("Supabase server configuration is missing");
  }

  return createSupabaseClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export async function GET() {
  try {
    await requireAdmin();

    const supabase = getAdminSupabase();

    const { data, error } = await supabase
      .from("redeem_codes")
      .select(
        "id, code, amount, status, expires_at, used_by, used_at, created_at"
      )
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ codes: data || [] });
  } catch (error) {
    console.error("Redeem codes GET error:", error);

    return NextResponse.json(
      { error: "Could not load redeem codes" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { user } = await requireAdmin();

    const supabase = getAdminSupabase();
    const body = await request.json();

    const code = String(body.code || "").trim().toUpperCase();
    const amount = Number(body.amount);
    const expiresAt = body.expires_at || null;

    if (!code || code.length > 50) {
      return NextResponse.json(
        { error: "Enter a valid code" },
        { status: 400 }
      );
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Amount must be greater than zero" },
        { status: 400 }
      );
    }

    if (
      expiresAt !== null &&
      (
        typeof expiresAt !== "string" ||
        !Number.isFinite(Date.parse(expiresAt)) ||
        Date.parse(expiresAt) <= Date.now()
      )
    ) {
      return NextResponse.json(
        { error: "Expiry date must be a valid future date" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("redeem_codes")
      .insert({
        code,
        amount,
        status: "active",
        expires_at: expiresAt,
        created_by: user.id,
      })
      .select(
        "id, code, amount, status, expires_at, used_by, used_at, created_at"
      )
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "This redeem code already exists" },
          { status: 409 }
        );
      }

      throw error;
    }

    return NextResponse.json({ success: true, code: data });
  } catch (error) {
    console.error("Redeem codes POST error:", error);

    return NextResponse.json(
      { error: "Could not create redeem code" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin();

    const supabase = getAdminSupabase();
    const body = await request.json();

    const id = Number(body.id);
    const status = String(body.status || "");

    if (!Number.isSafeInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Invalid code ID" },
        { status: 400 }
      );
    }

    if (status !== "expired") {
      return NextResponse.json(
        { error: "Only disabling active codes is allowed" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("redeem_codes")
      .update({ status: "expired" })
      .eq("id", id)
      .eq("status", "active")
      .select("id, code, status")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return NextResponse.json(
        { error: "Active code not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, code: data });
  } catch (error) {
    console.error("Redeem codes PATCH error:", error);

    return NextResponse.json(
      { error: "Could not update redeem code" },
      { status: 500 }
    );
  }
}
