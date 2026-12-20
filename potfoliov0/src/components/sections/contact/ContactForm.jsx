"use client";

import { useEffect, useRef, useState } from "react";
import Field from "@/components/ui/Field";
import MagneticButton from "@/components/ui/MagneticButton";
import RollText from "@/components/ui/RollText";
import { contact } from "@/data/contact";
import { EMPTY_FORM, FIELD_ORDER, LIMITS, validateContact, validateField } from "@/lib/validation";
import { cn } from "@/lib/utils";

const FALLBACK_ERROR = `Something went wrong. Please try again, or email ${contact.email} directly.`;
const INPUT =
  "w-full bg-transparent py-3 text-[1.05rem] outline-none placeholder:text-ink/30";
const CHOICE =
  "inline-block cursor-pointer select-none rounded-full border border-ink/25 px-4 py-2 font-mono text-[0.75rem] transition-colors duration-300 peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 hover:border-ink";

const describe = (field, errors) => (errors[field] ? `${field}-error` : undefined);

/** Validated inquiry form. Validation rules are shared with the API route. */
export default function ContactForm() {
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [serverError, setServerError] = useState("");
  const formRef = useRef(null);
  const successRef = useRef(null);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  const update = (field, value) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (errors[field]) setErrors((current) => ({ ...current, [field]: validateField(field, next) }));
  };

  const validateOnBlur = (field) =>
    setErrors((current) => ({ ...current, [field]: validateField(field, values) }));

  const toggleType = (type) =>
    update(
      "projectTypes",
      values.projectTypes.includes(type)
        ? values.projectTypes.filter((item) => item !== type)
        : [...values.projectTypes, type],
    );

  const submit = async (event) => {
    event.preventDefault();
    if (status === "sending") return;

    const { errors: found } = validateContact(values);
    setErrors(found);
    const firstInvalid = FIELD_ORDER.find((field) => found[field]);
    if (firstInvalid) {
      formRef.current?.querySelector(`[data-field="${firstInvalid}"]`)?.focus();
      return;
    }

    setStatus("sending");
    setServerError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.ok) {
        setValues(EMPTY_FORM);
        setStatus("success");
        return;
      }
      if (data.errors) setErrors(data.errors);
      setServerError(data.message ?? FALLBACK_ERROR);
      setStatus("error");
    } catch {
      setServerError(FALLBACK_ERROR);
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="fade-in flex flex-col items-start gap-6 opacity-0 outline-none">
        <h3 className="font-sans text-[clamp(1.75rem,3vw,2.8rem)] leading-tight tracking-tight">
          Thank you. Your message is on its way.
        </h3>
        <p className="max-w-[28rem] text-[1rem] leading-snug">
          I read every inquiry personally and reply within two working days.
        </p>
        <button type="button" onClick={() => setStatus("idle")} className="group/roll font-mono text-[0.8rem] underline underline-offset-4">
          <RollText>Send another message</RollText>
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div className="grid gap-x-10 md:grid-cols-2">
        <Field htmlFor="name" label="Your name" error={errors.name}>
          <input
            id="name"
            name="name"
            data-field="name"
            autoComplete="name"
            maxLength={LIMITS.name.max}
            placeholder="Jane Doe"
            className={INPUT}
            value={values.name}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describe("name", errors)}
            onChange={(event) => update("name", event.target.value)}
            onBlur={() => validateOnBlur("name")}
          />
        </Field>
        <Field htmlFor="email" label="Email address" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            data-field="email"
            autoComplete="email"
            placeholder="you@example.com"
            className={INPUT}
            value={values.email}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describe("email", errors)}
            onChange={(event) => update("email", event.target.value)}
            onBlur={() => validateOnBlur("email")}
          />
        </Field>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 font-mono text-[0.75rem] uppercase tracking-wide text-muted">What do you need?</legend>
        <div className="flex flex-wrap gap-2">
          {contact.projectTypes.map((type, index) => (
            <label key={type}>
              <input
                type="checkbox"
                name="projectTypes"
                value={type}
                data-field={index === 0 ? "projectTypes" : undefined}
                className="peer sr-only"
                checked={values.projectTypes.includes(type)}
                onChange={() => toggleType(type)}
              />
              <span className={CHOICE}>{type}</span>
            </label>
          ))}
        </div>
        <p id="projectTypes-error" role={errors.projectTypes ? "alert" : undefined} className="min-h-[1.1em] text-[0.8rem] text-red-700">
          {errors.projectTypes}
        </p>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 font-mono text-[0.75rem] uppercase tracking-wide text-muted">Budget (optional)</legend>
        <div className="flex flex-wrap gap-2">
          {contact.budgets.map((budget) => (
            <label key={budget}>
              <input
                type="radio"
                name="budget"
                value={budget}
                className="peer sr-only"
                checked={values.budget === budget}
                onChange={() => update("budget", budget)}
              />
              <span className={CHOICE}>{budget}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <Field
        htmlFor="message"
        label="Tell me about the project"
        error={errors.message}
        hint={`${values.message.length}/${LIMITS.message.max}`}
        className="mt-6"
      >
        <textarea
          id="message"
          name="message"
          data-field="message"
          rows={5}
          maxLength={LIMITS.message.max}
          placeholder="Dates, references, the feeling you want to leave people with..."
          className={cn(INPUT, "resize-none")}
          value={values.message}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={describe("message", errors)}
          onChange={(event) => update("message", event.target.value)}
          onBlur={() => validateOnBlur("message")}
        />
      </Field>

      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label>
          Company
          <input
            name="company"
            tabIndex={-1}
            autoComplete="off"
            value={values.company}
            onChange={(event) => update("company", event.target.value)}
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-6">
        <MagneticButton>
          <button
            type="submit"
            disabled={status === "sending"}
            className="group/roll rounded-full bg-ink px-9 py-5 font-mono text-[0.8rem] uppercase tracking-wide text-paper transition-opacity disabled:opacity-60"
          >
            <RollText>{status === "sending" ? "Sending…" : "Send message"}</RollText>
          </button>
        </MagneticButton>
        <p role="status" aria-live="polite" className="min-h-[1.2em] max-w-[24rem] text-[0.85rem] text-red-700">
          {status === "error" ? serverError : ""}
        </p>
      </div>
    </form>
  );
}
