import { NextResponse } from "next/server";
import { ContactDeliveryNotConfiguredError, sendContactEmail } from "@/lib/email";
import { contact } from "@/data/contact";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_LENGTH = {
  name: 120,
  email: 254,
  message: 5000,
};

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validateSubmission(data) {
  const errors = [];
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim() : "";
  const message = typeof data.message === "string" ? data.message.trim() : "";

  if (!name) errors.push("Name is required.");
  else if (name.length > MAX_LENGTH.name) errors.push("Name is too long.");

  if (!email) errors.push("Email is required.");
  else if (email.length > MAX_LENGTH.email || !EMAIL_PATTERN.test(email)) {
    errors.push("Enter a valid email address.");
  }

  if (!message) errors.push("Project details are required.");
  else if (message.length > MAX_LENGTH.message) errors.push("Project details are too long.");

  if (!contact.form.projectTypes.includes(data.projectType)) {
    errors.push("Choose a valid project type.");
  }
  if (!contact.form.budgets.includes(data.budget)) {
    errors.push("Choose a valid budget range.");
  }

  return {
    errors,
    submission: { name, email, message, projectType: data.projectType, budget: data.budget },
  };
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!isPlainObject(body)) {
    return NextResponse.json({ error: "Request body must be an object." }, { status: 400 });
  }

  const { errors, submission } = validateSubmission(body);
  if (errors.length) {
    return NextResponse.json({ errors }, { status: 400 });
  }

  try {
    await sendContactEmail(submission);
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof ContactDeliveryNotConfiguredError) {
      return NextResponse.json(
        { error: "Email delivery is not configured yet. Please use the email link instead." },
        { status: 503 },
      );
    }

    console.error("Contact message delivery failed:", error);
    return NextResponse.json({ error: "Unable to deliver your message right now." }, { status: 500 });
  }
}
