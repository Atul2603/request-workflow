import { NextRequest, NextResponse } from "next/server";
import { requests } from "../../../lib/store";
import { updateStatus } from "../../../lib/service";
import { canSubmit, canCancel, canReview } from "../../../lib/authorization";
import { Role, RequestStatus } from "../../../lib/types";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  const role = req.headers.get("role") as Role;
  const userId = req.headers.get("user-id")!;
  const body = await req.json();
  const { status } = body as { status?: RequestStatus };

  const request = requests.find((r) => r.id === id);
  if (!request)
    return NextResponse.json({ error: "Request not found" }, { status: 404 });

  // Authorization check
  if (status === "SUBMITTED" && !canSubmit(role, request, userId))
    return NextResponse.json({ error: "Not authorized" }, { status: 403 });

  if (status === "CANCELLED" && !canCancel(role, request, userId))
    return NextResponse.json({ error: "Not authorized" }, { status: 403 });

  if (
    (status === "APPROVED" || status === "REJECTED") &&
    !canReview(role)
  )
    return NextResponse.json({ error: "Not authorized" }, { status: 403 });

  try {
    const updated = updateStatus(request, status!);
    return NextResponse.json(updated);
  } catch (err: unknown) {
    if (err instanceof Error)
      return NextResponse.json({ error: err.message }, { status: 400 });

    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 400 }
    );
  }
}