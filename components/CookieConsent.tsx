"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const CONSENT_KEY = "speedpulse-cookie-consent";

export function getCookieConsent(): "accepted" | "rejected" | null {
  if (typeof window === "undefined") return null;
  const value = localStorage.getItem(CONSENT_KEY);
  if (value === "accepted" || value === "rejected") return value;
  return null;
}

export function setCookieConsent(value: "accepted" | "rejected") {
  localStorage.setItem(CONSENT_KEY, value);
  window.dispatchEvent(new Event("speedpulse-consent-change"));
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!getCookieConsent()) setVisible(true);
  }, []);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 shadow-2xl sm:inset-x-6"
    >
      <p className="text-sm font-semibold">Cookies and advertising</p>
      <p className="mt-2 text-sm leading-6 text-muted">
        We use essential local storage for your speed test history and theme. With your consent, Google AdSense may use
        cookies to show ads and measure performance. See our{" "}
        <Link href="/privacy-policy" className="font-medium text-[var(--accent)] underline-offset-2 hover:underline">
          Privacy Policy
        </Link>
        .
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            setCookieConsent("accepted");
            setVisible(false);
          }}
          className="rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
        >
          Accept
        </button>
        <button
          type="button"
          onClick={() => {
            setCookieConsent("rejected");
            setVisible(false);
          }}
          className="glass rounded-xl px-4 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]"
        >
          Reject non-essential
        </button>
      </div>
    </div>
  );
}
