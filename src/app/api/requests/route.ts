import { NextRequest, NextResponse } from "next/server";
import { requests } from "../../lib/store";
import { createRequest } from "../../lib/service";
import { createRequestSchema } from "../../lib/validation";
import { canCreate } from "../../lib/authorization";
import { Role } from "../../lib/types";

export async function GET() {
  return NextResponse.json(requests);
}

export async function POST(req: NextRequest) {
  const role = req.headers.get("role") as Role;
  const userId = req.headers.get("user-id")!;
  const body = await req.json();
  const parsed = createRequestSchema.parse(body);

  if (!canCreate(role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const newReq = createRequest(parsed.title, parsed.description, userId);
  return NextResponse.json(newReq, { status: 201 });
}