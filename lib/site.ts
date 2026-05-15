/** Production site URL — set NEXT_PUBLIC_SITE_URL in Vercel (e.g. https://speedcheck.space) */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://www.speedcheck.space";

export const siteName = "SpeedPulse";
export const contactEmail = "speedpulseapp@gmail.com";

/** Google AdSense publisher ID: ca-pub-XXXXXXXXXXXXXXXX */
export const adsenseClient =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-2040331922394590";

export function adsensePublisherId(client = adsenseClient) {
  if (!client) return "";
  return client.startsWith("ca-pub-") ? client.replace("ca-pub-", "pub-") : client;
}
