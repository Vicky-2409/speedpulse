"use client";

import clsx from "clsx";
import { CheckCircle2, Copy, Gauge, Globe2, History, Loader2, MapPin, Radio, RotateCcw, Server, Share2, ShieldCheck, UploadCloud, Wifi } from "lucide-react";
import type SpeedTestEngine from "@cloudflare/speedtest";
import type { MeasurementConfig, Results } from "@cloudflare/speedtest";
import { useEffect, useMemo, useRef, useState } from "react";

type Summary = {
  download: number;
  upload: number;
  ping: number;
  jitter: number;
};

type HistoryItem = Summary & {
  id: string;
  date: string;
  quality: string;
  isp?: string;
  country?: string;
};

type Identity = {
  ip?: string;
  isp?: string;
  city?: string;
  region?: string;
  country?: string;
  countryCode?: string;
};

const emptySummary: Summary = {
  download: 0,
  upload: 0,
  ping: 0,
  jitter: 0,
};

const measurements: MeasurementConfig[] = [
  { type: "latency", numPackets: 10 },
  { type: "download", bytes: 1e5, count: 2, bypassMinDuration: true },
  { type: "latency", numPackets: 20 },
  { type: "download", bytes: 1e6, count: 6 },
  { type: "upload", bytes: 1e5, count: 6 },
  { type: "download", bytes: 1e7, count: 4 },
  { type: "upload", bytes: 1e6, count: 4 },
  { type: "download", bytes: 2.5e7, count: 3 },
  { type: "upload", bytes: 1e7, count: 3 },
  { type: "download", bytes: 5e7, count: 2 },
  { type: "upload", bytes: 2.5e7, count: 2 },
];

const totalMeasurementSets = measurements.length;

function toMbps(bps?: number) {
  if (!bps || Number.isNaN(bps)) return 0;
  return Number((bps / 1_000_000).toFixed(1));
}

function safeNumber(value?: number) {
  if (!value || Number.isNaN(value)) return 0;
  return Number(value.toFixed(1));
}

function flagFromCountry(code?: string) {
  if (!code || code.length !== 2) return "";
  return code
    .toUpperCase()
    .split("")
    .map((char) => String.fromCodePoint(127397 + char.charCodeAt(0)))
    .join("");
}

function qualityFor(summary: Summary) {
  if (!summary.download && !summary.upload && !summary.ping && !summary.jitter) {
    return "Awaiting test";
  }
  if (summary.download >= 80 && summary.upload >= 15 && summary.ping <= 35 && summary.jitter <= 15) {
    return "Great for gaming";
  }
  if (summary.download >= 25 && summary.ping <= 80) {
    return "Good for streaming";
  }
  if (summary.upload < 5 || summary.ping > 120 || summary.jitter > 45) {
    return "Poor for video calls";
  }
  return "Ready for everyday browsing";
}

function qualityTone(summary: Summary) {
  if (!summary.download && !summary.upload && !summary.ping && !summary.jitter) return "text-muted";
  if (summary.download >= 80 && summary.upload >= 15 && summary.ping <= 35) return "text-[var(--accent)]";
  if (summary.download >= 25 && summary.ping <= 80) return "text-[var(--accent)]";
  if (summary.upload < 5 || summary.ping > 120) return "text-rose-400";
  return "text-muted";
}

function readResult(test: { results?: Results }): Summary {
  const results = test?.results;
  if (!results) return emptySummary;

  const download = toMbps(results.getDownloadBandwidth?.());
  const upload = toMbps(results.getUploadBandwidth?.());
  const ping = safeNumber(results.getUnloadedLatency?.());
  const jitter = safeNumber(results.getUnloadedJitter?.());

  return { download, upload, ping, jitter };
}

function downloadPoints(results?: Results) {
  return results?.getDownloadBandwidthPoints?.()?.map((point: { bps: number }) => Math.round(point.bps / 1_000_000)).filter((point: number) => point > 0) || [];
}

async function detectIdentity(): Promise<Identity> {
  const providers = [
    async () => {
      const response = await fetch("https://ipapi.co/json/");
      if (!response.ok) throw new Error("ipapi failed");
      const data = await response.json();
      return {
        ip: data.ip,
        isp: data.org || data.asn,
        city: data.city,
        region: data.region,
        country: data.country_name,
        countryCode: data.country_code,
      };
    },
    async () => {
      const response = await fetch("https://ipwho.is/");
      if (!response.ok) throw new Error("ipwho failed");
      const data = await response.json();
      if (data.success === false) throw new Error("ipwho unsuccessful");
      return {
        ip: data.ip,
        isp: data.connection?.isp || data.connection?.org,
        city: data.city,
        region: data.region,
        country: data.country,
        countryCode: data.country_code,
      };
    },
  ];

  for (const provider of providers) {
    try {
      const identity = await provider();
      if (identity.ip || identity.isp) return identity;
    } catch {
      // Try the next public metadata provider.
    }
  }

  return { isp: "ISP lookup unavailable", country: "Unknown" };
}

function describeArc(cx: number, cy: number, radius: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

function polarToCartesian(cx: number, cy: number, radius: number, angleInDegrees: number) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(angleInRadians),
    y: cy + radius * Math.sin(angleInRadians),
  };
}

export default function SpeedTestPanel() {
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [summary, setSummary] = useState<Summary>(emptySummary);
  const [animatedDownload, setAnimatedDownload] = useState(0);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [identity, setIdentity] = useState<Identity>({});
  const [status, setStatus] = useState("Ready to test your connection");
  const [phase, setPhase] = useState("Ready");
  const [lastTestAt, setLastTestAt] = useState<string>("");
  const [resultId, setResultId] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [chartPoints, setChartPoints] = useState<number[]>([]);
  const testRef = useRef<SpeedTestEngine | null>(null);
  const animatedDownloadRef = useRef(0);

  useEffect(() => {
    const stored = localStorage.getItem("speedpulse-history");
    if (stored) {
      try {
        setHistory(JSON.parse(stored));
      } catch {
        localStorage.removeItem("speedpulse-history");
      }
    }

    detectIdentity().then(setIdentity);
  }, []);

  useEffect(() => {
    const startValue = animatedDownloadRef.current;
    const endValue = summary.download;
    if (startValue === endValue) return;

    const duration = 750;
    const startTime = performance.now();
    let frame = 0;

    const animate = (time: number) => {
      const progressValue = Math.min((time - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progressValue, 3);
      const nextValue = Number((startValue + (endValue - startValue) * eased).toFixed(1));
      animatedDownloadRef.current = nextValue;
      setAnimatedDownload(nextValue);
      if (progressValue < 1) {
        frame = requestAnimationFrame(animate);
      }
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [summary.download]);

  const quality = qualityFor(summary);
  const displaySpeed = animatedDownload || 0;
  const meterMax = Math.max(100, Math.ceil(Math.max(displaySpeed, 100) / 50) * 50);
  const meterRatio = Math.min(displaySpeed / meterMax, 1);
  const progressEndAngle = -120 + Math.max(0.01, meterRatio) * 240;
  const markerPoint = polarToCartesian(160, 160, 118, progressEndAngle);
  const flag = flagFromCountry(identity.countryCode);
  const locationLabel = [identity.city, identity.region, identity.country].filter(Boolean).join(", ");
  const serverLocation = identity.city ? `Cloudflare edge near ${identity.city}` : "Cloudflare edge network";

  const statCards = useMemo(
    () => [
      { label: "Download", value: summary.download, suffix: "Mbps", icon: Gauge },
      { label: "Upload", value: summary.upload, suffix: "Mbps", icon: UploadCloud },
      { label: "Ping", value: summary.ping, suffix: "ms", icon: Radio },
      { label: "Jitter", value: summary.jitter, suffix: "ms", icon: Wifi },
    ],
    [summary],
  );

  async function startTest() {
    if (running) return;
    setError("");
    setCopied(false);
    setRunning(true);
    setProgress(2);
    setSummary(emptySummary);
    animatedDownloadRef.current = 0;
    setAnimatedDownload(0);
    setChartPoints([]);
    setStatus("Preparing a clean measurement");
    setPhase("Preparing");
    setLastTestAt("");
    setResultId("");

    try {
      const speedModule = await import("@cloudflare/speedtest");
      const SpeedTest = speedModule.default;
      const test = new SpeedTest({
        autoStart: false,
        measurements,
        measureDownloadLoadedLatency: true,
        measureUploadLoadedLatency: true,
        bandwidthFinishRequestDuration: 1200,
        loadedLatencyThrottle: 450,
        bandwidthPercentile: 0.9,
        latencyPercentile: 0.5,
      });
      testRef.current = test;

      test.onPhaseChange = ({ measurement, measurementId }: { measurement: MeasurementConfig; measurementId: number }) => {
        const nextProgress = Math.min(94, Math.round((measurementId / totalMeasurementSets) * 92) + 2);
        setProgress(nextProgress);
        setPhase(measurement.type === "upload" ? "Upload" : measurement.type === "download" ? "Download" : "Latency");
        setStatus(
          measurement.type === "upload"
            ? "Measuring upload speed"
            : measurement.type === "download"
              ? "Measuring download speed"
              : "Measuring ping and jitter",
        );
      };

      test.onResultsChange = ({ type }: { type: string }) => {
        const nextSummary = readResult(test);
        setSummary(nextSummary);
        const points = downloadPoints(test.results);
        if (points.length) setChartPoints(points.slice(-14));
        setStatus(type === "upload" ? "Measuring upload capacity" : type === "download" ? "Measuring download capacity" : "Checking ping and jitter");
      };

      test.onError = (message: string) => {
        setError(message || "The speed test could not complete. Check your connection and try again.");
      };

      test.onFinish = (results: Results) => {
        const finalSummary = readResult({ results });
        const nextSummary = finalSummary.download || finalSummary.upload || finalSummary.ping ? finalSummary : summary;
        const item: HistoryItem = {
          ...nextSummary,
          id: crypto.randomUUID(),
          date: new Date().toISOString(),
          quality: qualityFor(nextSummary),
          isp: identity.isp,
          country: identity.country,
        };
        setHistory((currentHistory) => {
          const nextHistory = [item, ...currentHistory].slice(0, 6);
          localStorage.setItem("speedpulse-history", JSON.stringify(nextHistory));
          return nextHistory;
        });
        setSummary(nextSummary);
        setProgress(100);
        setRunning(false);
        setPhase("Complete");
        setLastTestAt(new Date().toLocaleString());
        setResultId(item.id.slice(0, 8).toUpperCase());
        setStatus("Test complete");
        const points = downloadPoints(results);
        if (points.length) setChartPoints(points.slice(-14));
      };

      test.play();
    } catch (caught) {
      setRunning(false);
      setProgress(0);
      setPhase("Ready");
      setStatus("Ready to test your connection");
      setError(caught instanceof Error ? caught.message : "The speed test could not start.");
    }
  }

  const shareText = `SpeedPulse result: ${summary.download} Mbps download, ${summary.upload} Mbps upload, ${summary.ping} ms ping, ${summary.jitter} ms jitter. ${quality}.`;

  async function shareResult() {
    if (navigator.share) {
      await navigator.share({ title: "SpeedPulse speed test result", text: shareText, url: window.location.href });
      return;
    }
    await navigator.clipboard.writeText(shareText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  async function copyResult() {
    await navigator.clipboard.writeText(shareText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="glass-strong rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[var(--accent)]">Live test</p>
            <p className="text-sm text-muted">{status}</p>
          </div>
        </div>
        <div className={clsx("rounded-full border border-[var(--border)] px-3 py-1.5 text-sm font-medium", qualityTone(summary))}>{quality}</div>
      </div>

      <div className="mx-auto mt-8 w-full max-w-[25rem]">
        <div className="relative aspect-[1.35]">
          <svg className="h-full w-full overflow-visible" viewBox="0 0 320 230" aria-hidden="true">
            <path d={describeArc(160, 160, 118, -120, 120)} fill="none" stroke="color-mix(in srgb, var(--foreground) 11%, transparent)" strokeLinecap="round" strokeWidth="14" />
            <path d={describeArc(160, 160, 118, -120, progressEndAngle)} fill="none" stroke="var(--accent)" strokeLinecap="round" strokeWidth="14" />
            {[-120, -60, 0, 60, 120].map((angle) => {
              const outer = polarToCartesian(160, 160, 103, angle);
              const inner = polarToCartesian(160, 160, 91, angle);
              return (
                <g key={angle}>
                  <line x1={inner.x} x2={outer.x} y1={inner.y} y2={outer.y} stroke="color-mix(in srgb, var(--foreground) 24%, transparent)" strokeLinecap="round" strokeWidth="2" />
                </g>
              );
            })}
            <circle cx={markerPoint.x} cy={markerPoint.y} r="7" fill="var(--accent)" stroke="var(--panel-strong)" strokeWidth="4" className="transition-all duration-700" />
          </svg>
          <div className="absolute inset-x-0 bottom-2 text-center">
            <div className="text-6xl font-semibold tracking-tight sm:text-7xl">{displaySpeed ? displaySpeed.toFixed(1) : "0.0"}</div>
            <div className="mt-2 text-sm font-medium text-muted">Mbps download</div>
          </div>
          <div className="absolute bottom-10 left-8 text-xs font-medium text-muted">0</div>
          <div className="absolute bottom-10 right-8 text-xs font-medium text-muted">{meterMax}</div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2 text-center">
        {[
          ["Phase", phase],
          ["Server", "Cloudflare"],
          ["Mode", "Multi-stream"],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-[var(--border)] bg-[var(--panel)] px-3 py-2">
            <div className="text-[0.7rem] font-medium uppercase tracking-wide text-muted">{label}</div>
            <div className="mt-1 truncate text-sm font-semibold">{value}</div>
          </div>
        ))}
      </div>

      <div className="mt-7 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)]">
        <div className="relative h-2">
          <div className="h-full rounded-full bg-[var(--accent)] transition-all duration-500" style={{ width: `${progress}%` }} />
          {running ? <div className="scan absolute inset-y-0 w-16 bg-white/25" /> : null}
        </div>
      </div>

      <button
        onClick={startTest}
        disabled={running}
        className="mt-5 inline-flex w-full items-center justify-center gap-3 rounded-xl bg-[var(--accent)] px-6 py-3.5 text-base font-semibold text-white transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2 focus:ring-offset-[var(--background)] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {running ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Gauge className="size-5" aria-hidden="true" />}
        {running ? "Testing connection" : "Start Speed Test"}
      </button>

      {error ? <p className="mt-3 rounded-xl border border-rose-400/30 bg-rose-400/10 p-3 text-sm text-rose-300">{error}</p> : null}

      <div id="results" className="mt-6 grid grid-cols-2 gap-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4">
              <Icon className="mb-4 size-5 text-[var(--accent)]" aria-hidden="true" />
              <p className="text-xs font-medium text-muted">{card.label}</p>
              <p className="mt-2 text-2xl font-semibold">
                {card.value ? card.value.toFixed(1) : "0.0"} <span className="text-sm text-muted">{card.suffix}</span>
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_0.9fr]">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold">
            <Globe2 className="size-4 text-[var(--accent)]" aria-hidden="true" />
            Client
          </div>
          <div className="space-y-2 text-sm text-muted">
            <p>{flag ? <span className="mr-2">{flag}</span> : null}{identity.ip || "Detecting IP address"}</p>
            <p>{identity.isp || "Detecting ISP"}</p>
            <p className="flex items-center gap-2">
              <MapPin className="size-4" aria-hidden="true" />
              {locationLabel || "Location unavailable"}
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold">
            <Server className="size-4 text-[var(--accent)]" aria-hidden="true" />
            Server
          </div>
          <div className="space-y-2 text-sm text-muted">
            <p>{serverLocation}</p>
            <p>Engine: Cloudflare browser timing</p>
            <p>{resultId ? `Result ID: ${resultId}` : "Result ID appears after testing"}</p>
          </div>
        </div>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_0.9fr]">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold">
            <Wifi className="size-4 text-[var(--accent)]" aria-hidden="true" />
            Connection details
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-muted">Connections</p>
              <p className="mt-1 font-semibold">Multi-stream</p>
            </div>
            <div>
              <p className="text-muted">Protocol</p>
              <p className="mt-1 font-semibold">HTTPS</p>
            </div>
            <div>
              <p className="text-muted">Sample mode</p>
              <p className="mt-1 font-semibold">Accuracy</p>
            </div>
            <div>
              <p className="text-muted">Last test</p>
              <p className="mt-1 font-semibold">{lastTestAt || "Not run yet"}</p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4">
          <div className="mb-4 flex items-center justify-between text-sm font-semibold">
            <span>Download chart</span>
            <BarMeter points={chartPoints} />
          </div>
          {chartPoints.length ? (
            <div className="flex h-24 items-end gap-1.5">
              {chartPoints.map((point, index) => (
                <div
                  key={`${point}-${index}`}
                  className="flex-1 rounded-t-md bg-[var(--accent)] opacity-75 transition-all"
                  style={{ height: `${Math.max(10, Math.min((point / Math.max(...chartPoints, 1)) * 100, 100))}%` }}
                  title={`${point} Mbps`}
                />
              ))}
            </div>
          ) : (
            <div className="grid h-24 place-items-center rounded-xl border border-dashed border-[var(--border)] text-sm text-muted">
              Chart appears after the first download samples
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <button onClick={shareResult} className="glass inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold transition hover:border-[var(--accent)]">
          <Share2 className="size-4" aria-hidden="true" />
          Share results
        </button>
        <button onClick={copyResult} className="glass inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold transition hover:border-[var(--accent)]">
          {copied ? <CheckCircle2 className="size-4 text-[var(--accent)]" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          {copied ? "Copied" : "Copy result"}
        </button>
      </div>

      <div id="history" className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-semibold">
            <History className="size-5 text-[var(--accent)]" aria-hidden="true" />
            Recent test history
          </div>
          <button
            onClick={() => {
              localStorage.removeItem("speedpulse-history");
              setHistory([]);
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted transition hover:text-[var(--accent)]"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>
        <div className="space-y-3">
          {history.length ? (
            history.map((item) => (
              <div key={item.id} className="grid grid-cols-2 gap-2 rounded-xl border border-[var(--border)] p-3 text-sm sm:grid-cols-5">
                <span className="font-medium">{new Date(item.date).toLocaleDateString()}</span>
                <span>{item.download.toFixed(1)} Mbps down</span>
                <span>{item.upload.toFixed(1)} Mbps up</span>
                <span>{item.ping.toFixed(1)} ms ping</span>
                <span className="text-muted">{item.quality}</span>
              </div>
            ))
          ) : (
            <p className="rounded-xl border border-[var(--border)] p-4 text-sm text-muted">Your recent tests will appear here after the first run.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function BarMeter({ points }: { points: number[] }) {
  const average = points.length ? Math.round(points.reduce((sum, point) => sum + point, 0) / points.length) : 0;
  return <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs text-[var(--accent)]">{average} avg</span>;
}
