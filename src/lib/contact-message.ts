import { z } from "zod/v4";
import { siteConfig } from "@/lib/constants";

// Resend's shared test sender; it delivers only to the account owner's address.
const DEFAULT_SENDER = "Website <onboarding@resend.dev>";
const RESEND_URL = "https://api.resend.com/emails";
const TIMEOUT_MS = 8_000;

export const contactMessageSchema = z.object({
  email: z.string().email().max(254),
  subject: z.string().min(5).max(150),
  message: z.string().min(20).max(5_000),
  // Hidden from people, so only bots fill it in.
  company: z.string().max(0).optional(),
});

export type ContactMessage = z.infer<typeof contactMessageSchema>;

// Resolves to true only when the mail service accepted the message.
export async function deliverContactMessage(
  { email, subject, message }: ContactMessage,
  apiKey: string,
): Promise<boolean> {
  try {
    const response = await fetch(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM ?? DEFAULT_SENDER,
        to: [siteConfig.email],
        reply_to: email,
        subject: `Website: ${subject.replace(/\s+/g, " ")}`,
        text: `From: ${email}\n\n${message}`,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      console.error("Contact delivery failed with status", response.status);
    }
    return response.ok;
  } catch {
    console.error("Contact delivery failed: no answer from the mail service");
    return false;
  }
}
