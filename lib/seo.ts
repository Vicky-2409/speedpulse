import { siteUrl } from "@/lib/site";

export { siteUrl };

export const seoPages = [
  {
    slug: "best-internet-speed-for-gaming",
    title: "Best Internet Speed for Gaming",
    description:
      "Learn the best internet speed for gaming, including ideal download speed, upload speed, ping, latency, jitter, and stability targets.",
    h1: "Best Internet Speed for Gaming",
    intro:
      "Gaming feels best when latency is low, jitter is stable, and your connection has enough upload capacity for real-time inputs and voice chat.",
    sections: [
      ["Recommended gaming speed", "Aim for 50 Mbps download, 10 Mbps upload, ping under 40 ms, and jitter below 15 ms for a smooth gaming session."],
      ["What matters most", "Ping and jitter usually matter more than raw download speed. A fast connection with unstable latency can still feel laggy."],
      ["How to test", "Run a ping test online and internet speed test at different times of day to catch congestion and WiFi interference."],
    ],
  },
  {
    slug: "what-is-a-good-upload-speed",
    title: "What Is a Good Upload Speed",
    description:
      "Understand good upload speed targets for video calls, livestreaming, cloud backup, remote work, gaming, and mobile network speed tests.",
    h1: "What Is a Good Upload Speed?",
    intro:
      "Upload speed controls how quickly your device sends data, which matters for calls, livestreams, cloud work, and multiplayer games.",
    sections: [
      ["Everyday use", "5 to 10 Mbps upload is enough for most browsing, messaging, and HD video calls."],
      ["Creator workflows", "25 Mbps or more is better for livestreaming, large file uploads, and frequent cloud backups."],
      ["What to watch", "If upload speed drops while ping rises, video calls and games may stutter even when download speed looks strong."],
    ],
  },
  {
    slug: "why-is-my-internet-slow",
    title: "Why Is My Internet Slow",
    description:
      "Find common causes of slow internet, poor WiFi speed, high ping, weak upload speed, and broadband performance drops.",
    h1: "Why Is My Internet Slow?",
    intro:
      "Slow internet can come from WiFi signal problems, busy networks, old hardware, ISP congestion, background downloads, or high latency.",
    sections: [
      ["Common causes", "Distance from the router, crowded channels, VPN routing, outdated firmware, and overloaded devices can all reduce speed."],
      ["Quick checks", "Run a broadband speed checker near the router, then test again in the room where the problem happens."],
      ["When to call your ISP", "If wired tests are consistently far below your plan, save your SpeedPulse history and contact your provider."],
    ],
  },
  {
    slug: "ping-vs-latency-explained",
    title: "Ping vs Latency Explained",
    description:
      "A clear guide to ping, latency, jitter, and how these metrics affect gaming, video calls, streaming, and internet speed tests.",
    h1: "Ping vs Latency Explained",
    intro:
      "Ping is a practical measurement of latency: the time a small network request takes to travel to a server and back.",
    sections: [
      ["Latency basics", "Lower latency means quicker response. Under 30 ms is excellent, 30 to 60 ms is good, and above 100 ms can feel delayed."],
      ["Jitter basics", "Jitter is latency variation. Low jitter keeps voice, video, and games consistent."],
      ["How to improve it", "Use Ethernet, reduce background traffic, move closer to the router, or choose a nearer game or conference server."],
    ],
  },
  {
    slug: "how-to-improve-wifi-speed",
    title: "How to Improve WiFi Speed",
    description:
      "Practical ways to improve WiFi speed, reduce ping, improve upload speed, and get better results from an internet speed test.",
    h1: "How to Improve WiFi Speed",
    intro:
      "Better WiFi comes from stronger signal, cleaner channels, modern equipment, and fewer devices competing for airtime.",
    sections: [
      ["Router placement", "Place the router high, central, and away from thick walls, metal, appliances, and crowded cabinets."],
      ["Use modern bands", "Use 5 GHz or 6 GHz for speed when nearby, and 2.4 GHz for longer range when speed needs are modest."],
      ["Measure improvements", "Run a wifi speed test after each change so you can see what actually helped."],
    ],
  },
];

export function webPageSchema(path = "/") {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "SpeedPulse",
    url: `${siteUrl}${path}`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    description:
      "A modern internet speed test, wifi speed test, ping test online, upload speed test, and broadband speed checker.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}
