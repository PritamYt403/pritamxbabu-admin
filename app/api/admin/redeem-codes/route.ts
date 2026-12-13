
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();

    const supabase = await createClient();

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
    await requireAdmin();

    const supabase = await createClient();
    const body = await request.json();

    const code = String(body.code || "").trim().toUpperCase();
    const amount = Number(body.amount);
    const expiresAt = body.expires_at || null;

    if (!code || code.length > 50) {
      return NextResponse.json(
        { error: "Enter a valid code (maximum 50 characters)" },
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
      (typeof expiresAt !== "string" ||
        !Number.isFinite(Date.parse(expiresAt)) ||
        Date.parse(expiresAt) <= Date.now())
    ) {
      return NextResponse.json(
        { error: "Expiry date must be a valid future date" },
        { status: 400 }
      );
    }

    const { data: existing, error: checkError } = await supabase
      .from("redeem_codes")
      .select("id")
      .eq("code", code)
      .maybeSingle();

    if (checkError) throw checkError;

    if (existing) {
      return NextResponse.json(
        { error: "This redeem code already exists" },
        { status: 409 }
      );
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { error: "Admin authentication required" },
        { status: 401 }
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

    if (error) throw error;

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

    const supabase = await createClient();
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
