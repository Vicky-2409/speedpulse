"use client";

import { useEffect, useState } from "react";
import { adsenseClient } from "@/lib/site";
import { getCookieConsent } from "@/components/CookieConsent";

type AdSlotProps = {
  slot: string;
  format?: "auto" | "rectangle" | "horizontal" | "vertical";
  className?: string;
  label?: string;
};

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export default function AdSlot({ slot, format = "auto", className = "", label = "Advertisement" }: AdSlotProps) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const check = () => {
      setReady(getCookieConsent() === "accepted" && Boolean(adsenseClient) && Boolean(slot));
    };
    check();
    window.addEventListener("speedpulse-consent-change", check);
    return () => window.removeEventListener("speedpulse-consent-change", check);
  }, [slot]);

  useEffect(() => {
    if (!ready) return;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
    } catch {
      // AdSense not loaded yet.
    }
  }, [ready]);

  if (!ready) return null;

  return (
    <aside className={`ad-slot mx-auto w-full max-w-4xl ${className}`} aria-label={label}>
      <p className="mb-2 text-center text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <ins
        className="adsbygoogle block min-h-[90px] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--panel)]"
        style={{ display: "block" }}
        data-ad-client={adsenseClient}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
