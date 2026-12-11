"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { papers, products } from "@/lib/products";
import { contactReady, mailto, site } from "@/lib/site";

const input =
  "mt-1.5 block w-full rounded-md border border-line-strong bg-surface px-3.5 py-2.5 text-[15px] text-ink placeholder:text-muted/70 focus:border-cobalt focus:outline-none focus:ring-2 focus:ring-cobalt/20";
const check =
  "flex items-center gap-2.5 rounded-md border border-line px-3 py-2 text-[14.5px] text-ink has-[:checked]:border-cobalt has-[:checked]:bg-cobalt-soft";

export default function ContactForm({
  initialProduct,
  topic,
  paper,
}: {
  initialProduct?: string;
  /** "papers" pre-selects the technical papers */
  topic?: string;
  paper?: string;
}) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const wantsPapers = topic === "papers";
  const subject = wantsPapers ? "Technical papers request — PeopleSoft AI Studio" : "Demo request — PeopleSoft AI Studio";

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!contactReady) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const interests = data.getAll("interest").join(", ");
    const wanted = data.getAll("paper").join(", ");

    // No form service set up: open the visitor's email app with everything filled in.
    if (!site.formspreeId) {
      const body = [
        `Name: ${data.get("name")}`,
        `Email: ${data.get("email")}`,
        `Company: ${data.get("company") || "-"}`,
        `Role: ${data.get("role") || "-"}`,
        `Interested in: ${interests || "-"}`,
        `Technical papers: ${wanted || "-"}`,
        "",
        String(data.get("message") || ""),
      ].join("\n");
      window.location.href = mailto(subject, body);
      return;
    }

    setState("sending");
    try {
      data.set("interest", interests);
      data.set("paper", wanted);
      const res = await fetch(`https://formspree.io/f/${site.formspreeId}`, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      setState(res.ok ? "sent" : "error");
      if (res.ok) form.reset();
    } catch {
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div className="rounded-lg border border-line bg-surface p-10 text-center shadow-hair" role="status">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" strokeWidth={1.5} aria-hidden />
        <h2 className="mt-4 font-display text-xl font-semibold text-ink">Thanks — your message is on its way</h2>
        <p className="mt-2 text-muted">We&apos;ll reply by email.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-lg border border-line bg-surface p-6 shadow-hair sm:p-8">
      <input type="hidden" name="_subject" value={subject} />
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-ink">
          Name <span className="text-cobalt">*</span>
          <input name="name" required autoComplete="name" className={input} />
        </label>
        <label className="block text-sm font-medium text-ink">
          Work email <span className="text-cobalt">*</span>
          <input name="email" type="email" required autoComplete="email" className={input} />
        </label>
        <label className="block text-sm font-medium text-ink">
          Company
          <input name="company" autoComplete="organization" className={input} />
        </label>
        <label className="block text-sm font-medium text-ink">
          Role
          <input name="role" placeholder="e.g. PeopleSoft developer, HRIS manager" className={input} />
        </label>
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-medium text-ink">Products you&apos;re interested in</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {products.map((p) => (
            <label key={p.id} className={check}>
              <input type="checkbox" name="interest" value={p.name} defaultChecked={p.id === initialProduct} className="h-4 w-4 accent-cobalt" />
              {p.name}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="text-sm font-medium text-ink">Technical papers</legend>
        <div className="mt-2 grid gap-2">
          {papers.map((p) => (
            <label key={p.id} className={check}>
              <input
                type="checkbox"
                name="paper"
                value={p.title}
                defaultChecked={wantsPapers && (!paper || paper === p.id)}
                className="h-4 w-4 accent-cobalt"
              />
              {p.title}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="mt-6 block text-sm font-medium text-ink">
        Message
        <textarea
          name="message"
          rows={5}
          placeholder="Tell us about your PeopleSoft environment — release, database, modules — and what you'd like to see."
          className={input}
        />
      </label>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">We only use your details to reply to you.</p>
        <button type="submit" disabled={state === "sending" || !contactReady} className="btn-primary h-11 px-5 disabled:cursor-not-allowed disabled:opacity-50">
          {state === "sending" ? "Sending…" : wantsPapers ? "Request papers" : "Send request"} <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
      </div>
      {!contactReady && (
        <p className="mt-4 text-sm text-muted" role="note">
          The contact form isn&apos;t connected yet.
        </p>
      )}
      {state === "error" && (
        <p className="mt-4 text-sm text-red-600" role="alert">
          Something went wrong sending the form.
          {site.email && (
            <>
              {" "}Please email{" "}
              <a href={`mailto:${site.email}`} className="underline">
                {site.email}
              </a>
              .
            </>
          )}
        </p>
      )}
    </form>
  );
}
