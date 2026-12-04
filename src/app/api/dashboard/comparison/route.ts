import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getMonthOverMonthComparison, parseMonthParam } from "@/lib/queries/consumption";
import { CATEGORIES, isOneOf } from "@/lib/security/guards";

export const dynamic = "force-dynamic";

/**
 * GET /api/dashboard/comparison?resource=POWER&a=2026-11&b=2026-10
 * `a` is the month being looked at, `b` the one it is compared with. Both are
 * optional: default is the current month vs the previous one.
 */
export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if ((session.user as any).role !== "ADMINISTRATEUR") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const resource = searchParams.get("resource") || "POWER";
  if (!isOneOf(resource, CATEGORIES)) {
    return NextResponse.json({ error: "Invalid resource" }, { status: 400 });
  }

  const rawA = searchParams.get("a");
  const rawB = searchParams.get("b");
  const monthA = parseMonthParam(rawA);
  const monthB = parseMonthParam(rawB);
  if ((rawA && !monthA) || (rawB && !monthB)) {
    return NextResponse.json({ error: "Months must be YYYY-MM" }, { status: 400 });
  }

  try {
    return NextResponse.json(await getMonthOverMonthComparison(resource, monthA, monthB));
  } catch (error) {
    console.error("[COMPARISON_API_ERROR]", error);
    return NextResponse.json({ error: "Failed to compare months" }, { status: 500 });
  }
}
