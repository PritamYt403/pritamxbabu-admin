
import { requireAdmin } from "@/lib/admin-guard";
import RedeemCodesClient from "./redeem-codes-client";

export const dynamic = "force-dynamic";

export default async function RedeemCodesPage() {
  await requireAdmin();

  return <RedeemCodesClient />;
}
