import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    domain: "dangminhnhat.io.vn",
    module: "Studio 3D - Tin hoc 9",
  });
}