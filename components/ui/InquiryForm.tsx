"use client";

import { useId, useState } from "react";
import { site, studioWhatsappLink, whatsappLink } from "@/lib/site";

/**
 * Enquiry forms send nothing to a server: the form composes a message and
 * opens WhatsApp with it, addressed to the right person —
 *   website  → the web studio (Krevia)
 *   booking / contact → Subodit (Instagram DM if his WhatsApp isn't set yet)
 */
export type InquiryKind = "booking" | "website" | "contact";

type Props = {
  kind: InquiryKind;
  submitLabel: string;
  /** Show service / budget / scope fields */
  variant?: "booking" | "website";
};

const SERVICES = ["Music video", "Brand film", "Commercial", "Documentary", "Colour grading only", "Other"];
const BUDGETS = ["Under ₹50k", "₹50k – ₹1.5L", "₹1.5L – ₹5L", "₹5L+", "Not sure yet"];
const SCOPE = ["Premium web design", "3D / interactive", "Shopify", "WordPress", "Next.js", "Performance"];

const titles: Record<InquiryKind, string> = {
  booking: "Project enquiry",
  website: "Website enquiry",
  contact: "Hello",
};

function Field({ label, error, children, id }: { label: string; error?: string; children: React.ReactNode; id: string }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="eyebrow">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} className="text-xs text-[#e08a7f]">
          {error}
        </p>
      )}
    </div>
  );
}

/** 10–13 digits, optional +, spaces or dashes. */
export const PHONE_RE = /^\+?[\d\s-]{10,17}$/;
export const phoneOk = (v: string) => PHONE_RE.test(v) && v.replace(/\D/g, "").length >= 10 && v.replace(/\D/g, "").length <= 13;

const inputCls =
  "w-full border-0 border-b border-line bg-transparent px-0 py-3 text-base text-ink placeholder:text-muted/70 transition-colors focus:border-amber focus:outline-none focus-visible:outline-none aria-[invalid=true]:border-[#e08a7f]";

/** Where the message goes. Returns null if no WhatsApp number is configured. */
function destination(kind: InquiryKind, text: string) {
  return kind === "website" ? studioWhatsappLink(text) : whatsappLink(text);
}

/** Shown when there's no WhatsApp number for this recipient: copy + other channels. */
function Fallback({ summary, kind }: { summary: string; kind: InquiryKind }) {
  const [copied, setCopied] = useState(false);
  const web = kind === "website";
  const email = web ? site.webStudio.email : site.contact.email;
  const ig = web ? site.webStudio.instagram : site.social.instagramDm;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
    } catch {}
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm leading-relaxed text-ink-2">Send this directly and you&rsquo;ll get a reply within a day:</p>
      <pre className="max-h-40 overflow-auto whitespace-pre-wrap border border-line bg-panel p-4 font-mono text-xs leading-relaxed text-ink-2">
        {summary}
      </pre>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={copy} className="btn h-11!">
          {copied ? "Copied ✓" : "Copy message"}
        </button>
        {ig && (
          <a href={ig} target="_blank" rel="noreferrer" onClick={copy} className="btn btn-solid h-11!">
            Instagram DM ↗
          </a>
        )}
        {email && (
          <a
            href={`mailto:${email}?subject=${encodeURIComponent(summary.split("\n")[0])}&body=${encodeURIComponent(summary)}`}
            className="btn h-11!"
          >
            Email ↗
          </a>
        )}
      </div>
    </div>
  );
}

export function InquiryForm({ kind, submitLabel, variant }: Props) {
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const [errors, setErrors] = useState<{ name?: string; phone?: string; message?: string }>({});
  const [result, setResult] = useState<{ summary: string; opened: boolean } | null>(null);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "").trim();
    const name = get("name");
    const phone = get("phone");
    const message = get("message");

    const next: typeof errors = {};
    if (name.length < 2) next.name = "Please add your name.";
    if (!phoneOk(phone)) next.phone = "Add a number we can call or WhatsApp (10+ digits).";
    if (message.length < 10) next.message = "Tell us a little more (10+ characters).";
    setErrors(next);
    if (Object.keys(next).length) return;

    const scope = fd.getAll("scope").map(String).join(", ");
    const lines: (string | false)[] = [
      `${titles[kind]} — via ${site.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}`,
      `Name: ${name}`,
      `Phone / WhatsApp: ${phone}`,
      !!get("email") && `Email: ${get("email")}`,
      !!get("service") && `Service: ${get("service")}`,
      !!get("brand") && `Brand / website: ${get("brand")}`,
      !!scope && `Needs: ${scope}`,
      !!get("budget") && `Budget: ${get("budget")}`,
      "",
      message,
    ];
    const summary = lines.filter((l): l is string => l !== false).join("\n");

    const url = destination(kind, summary);
    if (url) window.open(url, "_blank", "noopener");
    setResult({ summary, opened: Boolean(url) });
  };

  if (result?.opened) {
    return (
      <div role="status" className="flex flex-col gap-4 py-6">
        <p className="meta text-amber">WhatsApp opened</p>
        <p className="text-2xl font-medium tracking-[-0.02em]">Just hit send in WhatsApp — you&rsquo;ll hear back within 24 hours.</p>
        <p className="text-sm text-ink-2">Didn&rsquo;t open? Use one of these instead:</p>
        <Fallback summary={result.summary} kind={kind} />
      </div>
    );
  }
  if (result) return <Fallback summary={result.summary} kind={kind} />;

  return (
    <form onSubmit={submit} className="flex flex-col gap-7" noValidate>
      <div className="grid gap-7 sm:grid-cols-2">
        <Field label="Name" id={id("name")} error={errors.name}>
          <input
            id={id("name")}
            name="name"
            autoComplete="name"
            required
            className={inputCls}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? `${id("name")}-err` : undefined}
          />
        </Field>
        <Field label="Phone / WhatsApp" id={id("phone")} error={errors.phone}>
          <input
            id={id("phone")}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            placeholder="+91 98765 43210"
            className={inputCls}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? `${id("phone")}-err` : undefined}
          />
        </Field>
      </div>

      <Field label="Email (optional)" id={id("email")}>
        <input id={id("email")} name="email" type="email" autoComplete="email" inputMode="email" className={inputCls} />
      </Field>

      {variant === "booking" && (
        <Field label="Service" id={id("service")}>
          <select id={id("service")} name="service" className={`${inputCls} [&>option]:bg-black`} defaultValue={SERVICES[0]}>
            {SERVICES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
      )}

      {variant === "website" && (
        <>
          <Field label="Brand / current website" id={id("brand")}>
            <input id={id("brand")} name="brand" placeholder="yourbrand.com or @handle" className={inputCls} />
          </Field>
          <fieldset className="flex flex-col gap-3">
            <legend className="eyebrow mb-3">What do you need?</legend>
            <div className="flex flex-wrap gap-2">
              {SCOPE.map((s) => (
                <label key={s} className="cursor-pointer">
                  <input type="checkbox" name="scope" value={s} className="peer sr-only" />
                  <span className="meta inline-block border border-line px-3 py-2 text-ink-2 transition-colors peer-checked:border-amber peer-checked:bg-amber peer-checked:text-black peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-amber">
                    {s}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <Field label="Budget" id={id("budget")}>
            <select id={id("budget")} name="budget" className={`${inputCls} [&>option]:bg-black`} defaultValue={BUDGETS[4]}>
              {BUDGETS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
        </>
      )}

      <Field label="Message" id={id("message")} error={errors.message}>
        <textarea
          id={id("message")}
          name="message"
          rows={4}
          className={`${inputCls} resize-none`}
          placeholder={
            variant === "website"
              ? "Tell me about your brand and what the site should feel like."
              : variant === "booking"
                ? "Dates, location, references, budget…"
                : undefined
          }
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? `${id("message")}-err` : undefined}
        />
      </Field>

      <button type="submit" className="btn btn-amber justify-center self-start" data-cursor="Send">
        {submitLabel} <span className="arrow" aria-hidden>→</span>
      </button>
    </form>
  );
}
