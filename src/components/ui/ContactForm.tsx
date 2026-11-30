import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { contactForm } from "../../config/contact";
import { profile } from "../../config/profile";
import Icon from "./Icon";

interface FormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
  /** Honeypot: real visitors never see or fill this */
  company: string;
}

type FieldName = "name" | "email" | "subject" | "message";
type Errors = Partial<Record<FieldName, string>>;
type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "mailto" }
  | { kind: "error"; message: string };

const EMPTY: FormValues = { name: "", email: "", subject: "", message: "", company: "" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ENDPOINT = ((import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined) ?? "").trim();
const { limits } = contactForm;

function validate(values: FormValues): Errors {
  const errors: Errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (name.length < limits.nameMin) errors.name = `Please enter your name (at least ${limits.nameMin} characters).`;
  else if (name.length > limits.nameMax) errors.name = `Name must be ${limits.nameMax} characters or fewer.`;

  if (!email) errors.email = "Please enter your email address.";
  else if (!EMAIL_RE.test(email)) errors.email = "That email address doesn't look right.";

  if (subject.length > limits.subjectMax) errors.subject = `Subject must be ${limits.subjectMax} characters or fewer.`;

  if (message.length < limits.messageMin) errors.message = `Please write a message (at least ${limits.messageMin} characters).`;
  else if (message.length > limits.messageMax) errors.message = `Message must be ${limits.messageMax} characters or fewer.`;

  return errors;
}

function buildMailto(values: FormValues): string {
  const subject = values.subject.trim() || contactForm.mailtoSubjectFallback;
  const body = `${values.message.trim()}\n\n${values.name.trim()} (${values.email.trim()})`;
  return `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

const INPUT =
  "w-full rounded-xl border bg-void/60 px-4 py-3 text-sm text-ink placeholder:text-mist-dim focus:outline-none focus:ring-1";
const inputClass = (invalid: boolean) =>
  `${INPUT} ${
    invalid
      ? "border-rose-400/70 focus:border-rose-400 focus:ring-rose-400"
      : "border-white/10 focus:border-neon-blue focus:ring-neon-blue"
  }`;

interface FieldProps {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}

function Field({ id, label, optional, error, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-mono text-[0.7rem] uppercase tracking-[0.2em] text-mist">
        {label}
        {optional && <span className="text-mist-dim"> (optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-xs text-rose-300">
          {error}
        </p>
      )}
    </div>
  );
}

export default function ContactForm() {
  const [values, setValues] = useState<FormValues>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const update =
    (field: FieldName) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      setValues((current) => ({ ...current, [field]: value }));
      if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
    };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status.kind === "sending") return;

    const found = validate(values);
    setErrors(found);
    const firstInvalid = (Object.keys(found) as FieldName[])[0];
    if (firstInvalid) {
      document.getElementById(`contact-${firstInvalid}`)?.focus();
      return;
    }

    // Spam trap filled in: pretend success, send nothing.
    if (values.company) {
      setStatus({ kind: "sent" });
      return;
    }

    // No backend configured: open the visitor's email app instead of pretending to send.
    if (!ENDPOINT) {
      window.location.href = buildMailto(values);
      setStatus({ kind: "mailto" });
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    setStatus({ kind: "sending" });

    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
        }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`Request failed (${response.status})`);
      setValues(EMPTY);
      setStatus({ kind: "sent" });
    } catch {
      setStatus({
        kind: "error",
        message: `Your message could not be sent. Please try again, or email ${profile.email} directly.`,
      });
    } finally {
      window.clearTimeout(timeout);
    }
  };

  const sending = status.kind === "sending";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5 p-5 sm:p-8" aria-label="Contact form">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="contact-name" label="Name" error={errors.name}>
          <input
            id="contact-name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={update("name")}
            maxLength={limits.nameMax + 20}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            placeholder="Your name"
            className={inputClass(Boolean(errors.name))}
          />
        </Field>
        <Field id="contact-email" label="Email" error={errors.email}>
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={values.email}
            onChange={update("email")}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            placeholder="you@example.com"
            className={inputClass(Boolean(errors.email))}
          />
        </Field>
      </div>

      <Field id="contact-subject" label="Subject" optional error={errors.subject}>
        <input
          id="contact-subject"
          type="text"
          value={values.subject}
          onChange={update("subject")}
          aria-invalid={Boolean(errors.subject)}
          aria-describedby={errors.subject ? "contact-subject-error" : undefined}
          placeholder="What is this about?"
          className={inputClass(Boolean(errors.subject))}
        />
      </Field>

      <Field id="contact-message" label="Message" error={errors.message}>
        <textarea
          id="contact-message"
          rows={6}
          value={values.message}
          onChange={update("message")}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          placeholder="Tell me about your idea or question..."
          className={`${inputClass(Boolean(errors.message))} resize-y`}
        />
        <p className="mt-2 text-right font-mono text-[0.65rem] text-mist-dim">
          {values.message.trim().length}/{limits.messageMax}
        </p>
      </Field>

      {/* Honeypot (hidden from people and assistive tech) */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={values.company}
            onChange={(event) => setValues((current) => ({ ...current, company: event.target.value }))}
          />
        </label>
      </div>

      <button type="submit" disabled={sending} className="btn-primary w-full sm:w-auto">
        <Icon name={ENDPOINT ? "send" : "mail"} className="h-4 w-4" />
        {sending ? "Sending..." : ENDPOINT ? "Send message" : "Open in email app"}
      </button>

      <div role="status" aria-live="polite" className="text-sm">
        {status.kind === "sent" && (
          <p className="flex items-start gap-2 text-neon-green">
            <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0" />
            Thanks! Your message was sent.
          </p>
        )}
        {status.kind === "mailto" && (
          <p className="text-neon-blue">
            Your email app should now open with your message ready to send. If nothing opened, email {profile.email}{" "}
            directly.
          </p>
        )}
        {status.kind === "error" && <p className="text-rose-300">{status.message}</p>}
      </div>

      {!ENDPOINT && (
        <p className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs leading-relaxed">
          This form isn't connected to a server yet, so it opens your email app with your message prefilled instead of
          sending it directly.
        </p>
      )}
    </form>
  );
}
