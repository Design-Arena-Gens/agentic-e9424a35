import { NextResponse } from "next/server";
import { runAgentOnce } from "@/lib/agent";
import { isConfigError } from "@/lib/config";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const result = await runAgentOnce();
    return NextResponse.json(result);
  } catch (error) {
    if (isConfigError(error)) {
      return NextResponse.json(
        { ok: false, message: error.message },
        { status: 400 },
      );
    }

    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { ok: false, message },
      { status: 500 },
    );
  }
}

export function GET() {
  return NextResponse.json(
    { ok: false, message: "Method not allowed." },
    { status: 405 },
  );
}
