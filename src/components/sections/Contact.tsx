"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Mail,
  Phone,
  Send,
} from "lucide-react";

function LinkedinIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}
import { PERSONAL_INFO } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/LenisProvider";
import { SectionHeader } from "@/components/sections/SectionHeader";

gsap.registerPlugin(ScrollTrigger);

export function Contact() {
  const { reducedMotion } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");

  // Track which fields have been interacted with (for browsers without :user-invalid or ARIA sync)
  const flaggedRef = useRef<WeakSet<HTMLElement>>(new WeakSet());
  const announcedRef = useRef<WeakSet<HTMLElement>>(new WeakSet());

  const linkError = (el: HTMLElement, shown: boolean) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) {
      el.setAttribute("aria-describedby", ids.join(" "));
    } else {
      el.removeAttribute("aria-describedby");
    }
  };

  const syncAria = (
    el: HTMLInputElement | HTMLTextAreaElement,
    announce = false
  ) => {
    const matchesUserInvalid =
      typeof el.matches === "function" && el.matches(":user-invalid");
    const hasFallbackInvalid = el.classList.contains("user-invalid-fallback");
    const isInvalid = matchesUserInvalid || hasFallbackInvalid;

    if (isInvalid) {
      el.setAttribute("aria-invalid", "true");
      linkError(el, true);
      flaggedRef.current.add(el);

      if (announce && !announcedRef.current.has(el)) {
        announcedRef.current.add(el);
        const errorEl = el.dataset.error
          ? document.getElementById(el.dataset.error)
          : null;
        if (errorEl) {
          setLiveAnnouncement(errorEl.textContent?.trim() || "");
        }
      }
    } else if (
      flaggedRef.current.has(el) ||
      el.getAttribute("aria-invalid") !== "true"
    ) {
      el.setAttribute("aria-invalid", "false");
      linkError(el, false);
      flaggedRef.current.delete(el);
      announcedRef.current.delete(el);
    }
  };

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-contact-reveal]", {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.contact.email);
      setCopied(true);
      setLiveAnnouncement("Email address copied to clipboard.");
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setLiveAnnouncement("Could not copy email address.");
    }
  };

  const handleFieldBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const el = e.currentTarget;
    if (!CSS.supports("selector(:user-invalid)") && el.value.length > 0) {
      el.classList.toggle("user-invalid-fallback", !el.validity.valid);
      el.classList.toggle("user-valid-fallback", el.validity.valid);
    }
    syncAria(el, true);
  };

  const handleFieldInput = (
    e: React.FormEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const el = e.currentTarget;
    if (
      el.classList.contains("user-invalid-fallback") ||
      el.classList.contains("user-valid-fallback")
    ) {
      el.classList.toggle("user-invalid-fallback", !el.validity.valid);
      el.classList.toggle("user-valid-fallback", el.validity.valid);
    }
    if (el.getAttribute("aria-invalid") === "true") {
      syncAria(el, false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setStatusMessage(null);

    const controls = Array.from(form.elements).filter(
      (el): el is HTMLInputElement | HTMLTextAreaElement =>
        el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement
    );

    let firstInvalid: HTMLInputElement | HTMLTextAreaElement | null = null;
    for (const control of controls) {
      if (!control.checkValidity()) {
        control.classList.add("user-invalid-fallback");
        control.classList.remove("user-valid-fallback");
        announcedRef.current.add(control);
        syncAria(control, false);
        if (!firstInvalid) firstInvalid = control;
      } else {
        control.classList.remove("user-invalid-fallback");
        control.classList.add("user-valid-fallback");
        syncAria(control, false);
      }
    }

    if (firstInvalid) {
      firstInvalid.focus();
      setLiveAnnouncement("Please fix the highlighted fields before sending.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData(form);
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          subject: formData.get("subject"),
          message: formData.get("message"),
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        message?: string;
      };

      if (!response.ok || !payload.ok) {
        throw new Error(payload.message || "Unable to send message right now.");
      }

      form.reset();
      controls.forEach((control) => {
        control.classList.remove(
          "user-invalid-fallback",
          "user-valid-fallback"
        );
        control.setAttribute("aria-invalid", "false");
        linkError(control, false);
      });

      setStatusMessage({
        type: "success",
        text:
          payload.message ||
          "Inquiry received. Thank you for reaching out — I will respond shortly.",
      });
      setLiveAnnouncement("Message sent successfully.");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Something went wrong. Please retry.";
      setStatusMessage({ type: "error", text: msg });
      setLiveAnnouncement(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="relative py-24 sm:py-32"
    >
      <div className="hairline-divider mx-auto mb-20 max-w-7xl" />

      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader
          index="06"
          eyebrow="Contact & Collaboration"
          title="Let’s architect something dependable."
          description="Open to senior backend engineering, Django full-stack roles, and technical collaborations."
        />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Direct Channels + Resume */}
          <div className="space-y-6 lg:col-span-5">
            <div
              data-contact-reveal
              className="rounded-3xl border border-white/10 bg-[#0b0c10] p-7"
            >
              <p className="font-mono text-xs tracking-[0.2em] text-blue-400 uppercase">
                Direct Channels
              </p>

              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#10131c] p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/12 text-blue-300">
                      <Mail className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
                        Email
                      </p>
                      <a
                        href={`mailto:${PERSONAL_INFO.contact.email}`}
                        className="block truncate text-sm font-medium text-white hover:text-blue-300"
                      >
                        {PERSONAL_INFO.contact.email}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/4 text-zinc-300 transition-colors hover:border-blue-400/50 hover:text-white"
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <a
                  href={PERSONAL_INFO.contact.phoneHref}
                  className="flex min-h-[56px] items-center justify-between rounded-2xl border border-white/8 bg-[#10131c] p-4 transition-colors hover:border-blue-400/40"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/12 text-blue-300">
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
                        Phone
                      </p>
                      <p className="text-sm font-medium text-white">
                        {PERSONAL_INFO.contact.phone}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                </a>

                <a
                  href={PERSONAL_INFO.contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[56px] items-center justify-between rounded-2xl border border-white/8 bg-[#10131c] p-4 transition-colors hover:border-blue-400/40"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/12 text-blue-300">
                      <LinkedinIcon />
                    </span>
                    <div>
                      <p className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
                        LinkedIn
                      </p>
                      <p className="text-sm font-medium text-white">
                        {PERSONAL_INFO.name}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                </a>

                <a
                  href={PERSONAL_INFO.contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[56px] items-center justify-between rounded-2xl border border-white/8 bg-[#10131c] p-4 transition-colors hover:border-violet-400/40"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/12 text-violet-300">
                      <GithubIcon />
                    </span>
                    <div>
                      <p className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
                        GitHub
                      </p>
                      <p className="text-sm font-medium text-white">
                        @puvinpks003-bot · Repositories
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-6 border-t border-white/8 pt-6">
                <a
                  href={PERSONAL_INFO.resumeUrl}
                  download={PERSONAL_INFO.resumeFilename}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-white/6 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-600"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download Resume (PDF)</span>
                </a>
              </div>
            </div>
          </div>

          {/* Interactive Contact Form */}
          <div data-contact-reveal className="lg:col-span-7">
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
              aria-labelledby="contact-form-heading"
              className="rounded-3xl border border-white/10 bg-[#0b0c10] p-7 sm:p-9"
            >
              <h3
                id="contact-form-heading"
                className="font-display text-2xl font-bold text-white"
              >
                Send a message
              </h3>
              <p className="mt-1.5 text-sm text-zinc-400">
                Share project scope, engineering team needs, or role details.
              </p>

              <div className="mt-7 space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="contact-name"
                      className="text-sm font-medium text-zinc-200"
                    >
                      Full name <span aria-hidden="true" className="text-blue-400">*</span>
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      minLength={2}
                      autoComplete="name"
                      enterKeyHint="next"
                      aria-invalid="false"
                      data-error="contact-name-error"
                      onBlur={handleFieldBlur}
                      onInput={handleFieldInput}
                      placeholder="Your name"
                      className="field-control w-full rounded-xl px-4 py-3"
                    />
                    <div
                      id="contact-name-error"
                      className="field-error items-center gap-1.5 text-xs text-red-400"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Please enter your name (at least 2 characters).</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="contact-email"
                      className="text-sm font-medium text-zinc-200"
                    >
                      Email address{" "}
                      <span aria-hidden="true" className="text-blue-400">*</span>
                    </label>
                    <span id="contact-email-hint" className="text-xs text-zinc-400">
                      Format: you@example.com
                    </span>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="next"
                      aria-invalid="false"
                      aria-describedby="contact-email-hint"
                      data-error="contact-email-error"
                      onBlur={handleFieldBlur}
                      onInput={handleFieldInput}
                      placeholder="you@company.com"
                      className="field-control w-full rounded-xl px-4 py-3"
                    />
                    <div
                      id="contact-email-error"
                      className="field-error items-center gap-1.5 text-xs text-red-400"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Enter a valid email address like you@example.com.</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="contact-subject"
                    className="text-sm font-medium text-zinc-200"
                  >
                    Subject <span aria-hidden="true" className="text-blue-400">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    minLength={3}
                    enterKeyHint="next"
                    aria-invalid="false"
                    data-error="contact-subject-error"
                    onBlur={handleFieldBlur}
                    onInput={handleFieldInput}
                    placeholder="Backend engineering role / Project inquiry"
                    className="field-control w-full rounded-xl px-4 py-3"
                  />
                  <div
                    id="contact-subject-error"
                    className="field-error items-center gap-1.5 text-xs text-red-400"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Please provide a short subject.</span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="contact-message"
                    className="text-sm font-medium text-zinc-200"
                  >
                    Message <span aria-hidden="true" className="text-blue-400">*</span>
                  </label>
                  <span id="contact-message-hint" className="text-xs text-zinc-400">
                    Include timeline, system requirements, or role details.
                  </span>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    minLength={10}
                    aria-invalid="false"
                    aria-describedby="contact-message-hint"
                    data-error="contact-message-error"
                    onBlur={handleFieldBlur}
                    onInput={handleFieldInput}
                    placeholder="Tell me about what you're building..."
                    className="field-control w-full resize-y rounded-xl px-4 py-3"
                  />
                  <div
                    id="contact-message-error"
                    className="field-error items-center gap-1.5 text-xs text-red-400"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Please write a message of at least 10 characters.</span>
                  </div>
                </div>

                {statusMessage && (
                  <div
                    role="status"
                    className={`rounded-xl border px-4 py-3 text-sm ${
                      statusMessage.type === "success"
                        ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
                        : "border-red-400/35 bg-red-500/10 text-red-200"
                    }`}
                  >
                    {statusMessage.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:from-blue-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{submitting ? "Sending..." : "Send Inquiry"}</span>
                </button>
              </div>

              {/* Centralized polite live region */}
              <div aria-live="polite" className="visually-hidden">
                {liveAnnouncement}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
