"use client";

import { useState } from "react";
import { MailIcon } from "@/components/icons";
import type { Dictionary } from "@/types/news";

interface NewsletterSectionProps {
  copy: Dictionary["newsletter"];
}

export function NewsletterSection({ copy }: NewsletterSectionProps) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <section
      id="newsletter"
      aria-labelledby="newsletter-heading"
      className="scroll-mt-32 border-t border-border bg-surface py-10 sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 border border-border-strong border-t-2 border-t-brand bg-bg p-5 sm:p-8 lg:grid-cols-12 lg:p-10">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-brand uppercase">
              <MailIcon className="h-4 w-4" />
              <span>{copy.eyebrow}</span>
            </div>
            <h2
              id="newsletter-heading"
              className="mt-2 font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl"
            >
              {copy.title}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
              {copy.description}
            </p>
          </div>

          <div className="lg:col-span-5">
            <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
              <label htmlFor="newsletter-email" className="sr-only">
                {copy.emailPlaceholder}
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (submitted) setSubmitted(false);
                }}
                placeholder={copy.emailPlaceholder}
                className="h-11 flex-1 border border-border-strong bg-bg px-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
              />
              <button
                type="submit"
                className="h-11 shrink-0 bg-brand px-6 text-sm font-bold tracking-wide text-white uppercase transition-colors hover:bg-brand-dark"
              >
                {copy.button}
              </button>
            </form>

            {submitted ? (
              <p role="status" className="mt-2.5 text-xs font-semibold text-brand">
                {copy.demoFeedback}
              </p>
            ) : (
              <p className="mt-2.5 text-xs text-ink-muted">{copy.disclaimer}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
