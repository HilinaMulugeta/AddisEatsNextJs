import { getAuthenticatedUser } from "@/lib/auth";
import { ensureDatabase, getDatabase } from "@/lib/database";
import { getOrderDashboardSummary } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return Response.json({ ok: false, error: "Authentication required" }, { status: 401 });
  }

  try {
    await ensureDatabase();
    const sql = getDatabase();
    const columns = await sql`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'orders'
      ORDER BY ordinal_position
    `;
    const summary = await getOrderDashboardSummary(user.id);

    return Response.json({
      ok: true,
      email: user.email,
      orderCount: summary.orderCount,
      orderColumns: columns.map((column) => column.column_name),
    });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        email: user.email,
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
