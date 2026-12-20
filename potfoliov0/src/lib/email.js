/**
 * Contact email delivery. This file is the ONLY place that talks to an email
 * provider: implement `deliver` once and the whole form works end to end.
 */

const buildMessage = ({ name, email, projectTypes, budget, message }) => ({
  to: process.env.CONTACT_TO_EMAIL,
  from: process.env.CONTACT_FROM_EMAIL,
  replyTo: email,
  subject: `New inquiry from ${name}`,
  text: [
    `Name: ${name}`,
    `Email: ${email}`,
    `Project: ${projectTypes.join(", ")}`,
    `Budget: ${budget || "Not specified"}`,
    "",
    message,
  ].join("\n"),
});

/**
 * Replace the body of this function with your provider call (Resend, Postmark,
 * SES, SendGrid, SMTP...). Throw on failure so the API route can report it.
 * Until EMAIL_PROVIDER_API_KEY is set the form succeeds without sending, so
 * the UI can be developed before an account exists.
 *
 * @param {ReturnType<typeof buildMessage>} message
 * @returns {Promise<{ delivered: boolean }>}
 */
const deliver = async () => {
  if (!process.env.EMAIL_PROVIDER_API_KEY) return { delivered: false };
  throw new Error(
    "EMAIL_PROVIDER_API_KEY is set but deliver() in src/lib/email.js has no provider call yet.",
  );
};

/** @param {import("@/lib/validation").EMPTY_FORM} payload validated form values */
export const sendContactEmail = async (payload) => {
  const { delivered } = await deliver(buildMessage(payload));
  return { delivered };
};
