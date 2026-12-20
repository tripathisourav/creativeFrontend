import { contact } from "@/data/contact";

export const LIMITS = {
  name: { min: 2, max: 80 },
  email: { max: 254 },
  message: { min: 10, max: 2000 },
};

export const EMPTY_FORM = {
  name: "",
  email: "",
  projectTypes: [],
  budget: "",
  message: "",
  company: "", // honeypot: real people never fill this in
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const rules = {
  name: (value) => {
    if (value.length < LIMITS.name.min) return "Enter your name.";
    if (value.length > LIMITS.name.max) return `Keep your name under ${LIMITS.name.max} characters.`;
    return "";
  },
  email: (value) => {
    if (!value) return "Enter your email address.";
    if (value.length > LIMITS.email.max || !EMAIL_PATTERN.test(value)) {
      return "Enter a valid email address, like name@example.com.";
    }
    return "";
  },
  projectTypes: (value) => (value.length === 0 ? "Choose at least one project type." : ""),
  budget: (value) =>
    value && !contact.budgets.includes(value) ? "Choose one of the budget ranges." : "",
  message: (value) => {
    if (value.length < LIMITS.message.min) {
      return `Tell me a little more — at least ${LIMITS.message.min} characters.`;
    }
    if (value.length > LIMITS.message.max) return `Keep the message under ${LIMITS.message.max} characters.`;
    return "";
  },
};

export const FIELD_ORDER = Object.keys(rules);

const text = (value) => (typeof value === "string" ? value.trim() : "");

/** Normalises untrusted input into the shape of EMPTY_FORM. */
export const sanitize = (input = {}) => ({
  name: text(input.name),
  email: text(input.email).toLowerCase(),
  projectTypes: Array.isArray(input.projectTypes)
    ? input.projectTypes.filter((type) => contact.projectTypes.includes(type))
    : [],
  budget: text(input.budget),
  message: text(input.message),
  company: text(input.company),
});

export const validateField = (field, values) => rules[field]?.(sanitize(values)[field]) ?? "";

/** Shared by the form (inline errors) and the API route (server-side check). */
export const validateContact = (input) => {
  const values = sanitize(input);
  const errors = {};
  FIELD_ORDER.forEach((field) => {
    const message = rules[field](values[field]);
    if (message) errors[field] = message;
  });
  return { values, errors };
};
