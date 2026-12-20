import { NextResponse } from "next/server";
import { sendContactEmail } from "@/lib/email";
import { validateContact } from "@/lib/validation";

const MAX_BODY_BYTES = 20_000;

const respond = (body, status) => NextResponse.json(body, { status });

export async function POST(request) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) return respond({ ok: false, message: "Message is too large." }, 413);

  let payload;
  try {
    payload = await request.json();
  } catch {
    return respond({ ok: false, message: "Invalid request." }, 400);
  }

  const { values, errors } = validateContact(payload);

  // Honeypot: pretend success so bots learn nothing.
  if (values.company) return respond({ ok: true }, 200);

  if (Object.keys(errors).length > 0) {
    return respond({ ok: false, message: "Please check the highlighted fields.", errors }, 422);
  }

  try {
    await sendContactEmail(values);
    return respond({ ok: true }, 200);
  } catch (error) {
    console.error("[contact] delivery failed:", error);
    return respond({ ok: false, message: "I couldn't send your message. Please try again shortly." }, 500);
  }
}
