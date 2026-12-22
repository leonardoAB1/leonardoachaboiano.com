import { NextResponse } from "next/server";
import {
  contactMessageSchema,
  deliverContactMessage,
} from "@/lib/contact-message";

export async function POST(request: Request): Promise<NextResponse> {
  const body: unknown = await request.json().catch(() => null);
  const parsed = contactMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Delivery unavailable" },
      { status: 503 },
    );
  }

  const delivered = await deliverContactMessage(parsed.data, apiKey);
  return delivered
    ? NextResponse.json({ success: true })
    : NextResponse.json({ error: "Delivery failed" }, { status: 502 });
}
