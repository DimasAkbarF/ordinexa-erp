import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "healthy",
    service: "NEXORA ERP API v1",
    version: "0.1.0",
    databaseConfigured: Boolean(process.env.DATABASE_URL),
    timestamp: new Date().toISOString(),
    requestId: `req_${randomUUID().slice(0, 8)}`,
  });
}
