import { NextResponse } from "next/server";
import { z } from "zod/v4";

const schema = z.object({
  email: z.string().email(),
  subject: z.string().min(5),
  message: z.string().min(20),
});

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json();
    schema.parse(body);
    // No delivery yet, so never report success for a message nobody receives.
    return NextResponse.json(
      { error: "Delivery unavailable" },
      { status: 503 },
    );
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
