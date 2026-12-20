export class ContactDeliveryNotConfiguredError extends Error {
  constructor() {
    super("No contact email provider has been configured.");
    this.name = "ContactDeliveryNotConfiguredError";
  }
}

/**
 * Replace this function body with the chosen provider integration.
 * The API route deliberately reports a clear 503 until delivery is configured.
 */
export async function sendContactEmail() {
  throw new ContactDeliveryNotConfiguredError();
}
