import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Antenna,
  BatteryCharging,
  CircleDot,
  Cpu,
  Download,
  Gauge,
  Orbit,
  Pause,
  Play,
  Radar,
  Radio,
  Satellite,
  ShieldAlert,
  Signal,
  Sparkles,
  Thermometer,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  Radar as RadarShape,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type MissionMode = "CRUISE" | "BURN" | "SCIENCE" | "SAFEHOLD";
type TelemetryPoint = {
  timestamp: string;
  tPlus: number;
  mode: MissionMode;
  power: number;
  temperature: number;
  pressure: number;
  signal: number;
  radiation: number;
  oxygen: number;
  velocity: number;
  altitude: number;
  battery: number;
  thermalLoad: number;
  packetLoss: number;
  crewLoad: number;
  anomalyScore: number;
  event: string;
};

const emptyPoint: TelemetryPoint = {
  timestamp: new Date().toISOString(),
  tPlus: 0,
  mode: "CRUISE",
  power: 0,
  temperature: 0,
  pressure: 0,
  signal: 0,
  radiation: 0,
  oxygen: 0,
  velocity: 0,
  altitude: 0,
  battery: 0,
  thermalLoad: 0,
  packetLoss: 0,
  crewLoad: 0,
  anomalyScore: 0,
  event: "Awaiting telemetry lock",
};

const formatTime = (iso: string) =>
  new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date(iso));

const compact = (value: number, digits = 1) =>
  new Intl.NumberFormat("en", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);

function useTelemetry() {
  const [points, setPoints] = useState<TelemetryPoint[]>([]);
  const [live, setLive] = useState(true);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    fetch("/api/telemetry/snapshot")
      .then(res => res.json())
      .then((payload: { history?: TelemetryPoint[] }) => {
        if (payload.history?.length) setPoints(payload.history.slice(-90));
      })
      .catch(() => setConnected(false));
  }, []);

  useEffect(() => {
    if (!live) {
      setConnected(false);
      return;
    }

    const source = new EventSource("/api/telemetry/stream");
    source.addEventListener("open", () => setConnected(true));
    source.addEventListener("error", () => setConnected(false));
    source.addEventListener("snapshot", event => {
      const payload = JSON.parse((event as MessageEvent).data) as { history: TelemetryPoint[] };
      setPoints(payload.history.slice(-90));
    });
    source.addEventListener("telemetry", event => {
      const point = JSON.parse((event as MessageEvent).data) as TelemetryPoint;
      setPoints(previous => [...previous.slice(-89), point]);
    });

    return () => source.close();
  }, [live]);

  return { points, live, setLive, connected };
}

function MetricTile({
  label,
  value,
  unit,
  tone,
  icon: Icon,
}: {
  label: string;
  value: string;
  unit: string;
  tone: string;
  icon: LucideIcon;
}) {
  return (
    <div className="astra-panel p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[0.68rem] uppercase tracking-[0.24em] text-slate-400">{label}</p>
          <div className="flex items-end gap-2">
            <span className="text-3xl font-semibold text-white">{value}</span>
            <span className="pb-1 text-xs font-medium text-slate-400">{unit}</span>
          </div>
        </div>
        <div className={`grid h-10 w-10 place-items-center border ${tone}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

export default function Telemetry() {
  const { points, live, setLive, connected } = useTelemetry();
  const latest = points.at(-1) ?? emptyPoint;
  const [channel, setChannel] = useState<"flight" | "comms" | "life">("flight");

  const chartData = useMemo(
    () =>
      points.map(point => ({
        ...point,
        time: formatTime(point.timestamp),
        thermal: Math.round(point.thermalLoad * 100),
      })),
    [points]
  );

  const radarData = [
    { axis: "Power", value: latest.power },
    { axis: "Signal", value: latest.signal },
    { axis: "Battery", value: latest.battery },
    { axis: "Oxygen", value: latest.oxygen },
    { axis: "Crew", value: latest.crewLoad },
    { axis: "Risk", value: 100 - latest.anomalyScore },
  ];

  const channelBars =
    channel === "flight"
      ? [
          { name: "Velocity", value: latest.velocity * 10 },
          { name: "Altitude", value: latest.altitude / 5 },
          { name: "Power", value: latest.power },
          { name: "Thermal", value: latest.thermalLoad * 100 },
        ]
      : channel === "comms"
        ? [
            { name: "Signal", value: latest.signal },
            { name: "Antenna", value: 88 - latest.packetLoss },
            { name: "Packets", value: 100 - latest.packetLoss * 5 },
            { name: "Noise", value: Math.max(4, latest.radiation * 80) },
          ]
        : [
            { name: "Oxygen", value: latest.oxygen },
            { name: "Pressure", value: latest.pressure },
            { name: "Crew", value: latest.crewLoad },
            { name: "Battery", value: latest.battery },
          ];

  const exportTelemetry = () => {
    const blob = new Blob([JSON.stringify(points, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `astra-telemetry-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen overflow-hidden bg-[#03070d] text-slate-100">
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(rgba(53,180,255,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(53,180,255,0.055)_1px,transparent_1px)] bg-[size:44px_44px]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_22%_18%,rgba(0,210,190,0.16),transparent_32%),radial-gradient(circle_at_80%_20%,rgba(255,176,72,0.12),transparent_28%),linear-gradient(180deg,rgba(7,18,31,0.25),#03070d_76%)]" />

      <main className="relative mx-auto flex w-full max-w-[1640px] flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8">
        <header className="astra-panel flex flex-col gap-5 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="grid h-14 w-14 place-items-center border border-cyan-300/40 bg-cyan-300/10 text-cyan-200 shadow-[0_0_28px_rgba(34,211,238,0.25)]">
              <Satellite className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.36em] text-cyan-200/80">Astra Mission Control</p>
              <h1 className="text-3xl font-semibold leading-tight text-white sm:text-5xl">
                ORBITAL COMMAND DECK
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
            <div className="astra-status border-emerald-300/40 bg-emerald-300/10 text-emerald-200">
              <span className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-300" : "bg-red-300"} animate-pulse`} />
              {connected ? "SSE LINK ONLINE" : "LINK STANDBY"}
            </div>
            <div className="astra-status border-amber-300/40 bg-amber-300/10 text-amber-100">
              <Sparkles className="h-3.5 w-3.5" />
              {latest.mode}
            </div>
            <button
              onClick={() => setLive(value => !value)}
              className="astra-command border-cyan-300/40 text-cyan-100 hover:bg-cyan-300/10"
            >
              {live ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {live ? "Pause Feed" : "Resume Feed"}
            </button>
            <button
              onClick={exportTelemetry}
              className="astra-command border-slate-500/60 text-slate-200 hover:bg-white/10"
            >
              <Download className="h-4 w-4" />
              Export
            </button>
          </div>
        </header>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.45fr_0.75fr]">
          <div className="astra-panel min-h-[420px] p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Trajectory telemetry</p>
                <h2 className="text-xl font-semibold text-white">Live Flight Envelope</h2>
              </div>
              <div className="flex gap-2">
                {(["flight", "comms", "life"] as const).map(item => (
                  <button
                    key={item}
                    onClick={() => setChannel(item)}
                    className={`px-3 py-2 text-xs uppercase tracking-[0.18em] transition ${
                      channel === item
                        ? "border border-cyan-300/50 bg-cyan-300/15 text-cyan-100"
                        : "border border-slate-700 bg-slate-950/60 text-slate-400 hover:text-white"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-[315px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="powerGlow" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.55} />
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="signalGlow" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="5%" stopColor="#34d399" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#34d399" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(148,163,184,0.13)" vertical={false} />
                  <XAxis dataKey="time" minTickGap={38} stroke="#64748b" tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(2, 8, 23, 0.94)",
                      border: "1px solid rgba(34, 211, 238, 0.32)",
                      borderRadius: 0,
                      color: "#e2e8f0",
                    }}
                  />
                  <Area type="monotone" dataKey="power" stroke="#22d3ee" fill="url(#powerGlow)" strokeWidth={2} dot={false} />
                  <Area type="monotone" dataKey="signal" stroke="#34d399" fill="url(#signalGlow)" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="thermal" stroke="#f59e0b" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid gap-5">
            <div className="astra-panel p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Systems coherence</p>
                  <h2 className="text-xl font-semibold text-white">Mission Mesh</h2>
                </div>
                <Radar className="h-5 w-5 text-amber-200" />
              </div>
              <div className="h-[230px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(148,163,184,0.22)" />
                    <PolarAngleAxis dataKey="axis" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <RadarShape dataKey="value" stroke="#fbbf24" fill="#f59e0b" fillOpacity={0.24} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="astra-panel p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Current event</p>
                  <h2 className="text-xl font-semibold text-white">{latest.event}</h2>
                </div>
                <CircleDot className="h-5 w-5 text-cyan-200" />
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="border border-slate-700/70 bg-slate-950/60 p-3">
                  <p className="text-[0.65rem] uppercase tracking-[0.18em] text-slate-500">T+</p>
                  <p className="text-lg font-semibold text-white">{latest.tPlus}s</p>
                </div>
                <div className="border border-slate-700/70 bg-slate-950/60 p-3">
                  <p className="text-[0.65rem] uppercase tracking-[0.18em] text-slate-500">Risk</p>
                  <p className="text-lg font-semibold text-amber-100">{compact(latest.anomalyScore, 0)}%</p>
                </div>
                <div className="border border-slate-700/70 bg-slate-950/60 p-3">
                  <p className="text-[0.65rem] uppercase tracking-[0.18em] text-slate-500">Mode</p>
                  <p className="text-lg font-semibold text-cyan-100">{latest.mode}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <MetricTile icon={Zap} label="Power Bus" value={compact(latest.power)} unit="kW" tone="border-cyan-300/40 bg-cyan-300/10 text-cyan-100" />
          <MetricTile icon={Thermometer} label="Thermal Core" value={compact(latest.temperature)} unit="C" tone="border-amber-300/40 bg-amber-300/10 text-amber-100" />
          <MetricTile icon={Signal} label="Signal Lock" value={compact(latest.signal)} unit="%" tone="border-emerald-300/40 bg-emerald-300/10 text-emerald-100" />
          <MetricTile icon={ShieldAlert} label="Anomaly" value={compact(latest.anomalyScore, 0)} unit="score" tone="border-rose-300/40 bg-rose-300/10 text-rose-100" />
        </section>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-[0.8fr_1.2fr_0.8fr]">
          <div className="astra-panel p-5">
            <div className="mb-4 flex items-center gap-2 text-cyan-100">
              <Orbit className="h-5 w-5" />
              <h2 className="text-lg font-semibold">Orbital State</h2>
            </div>
            <div className="space-y-4">
              {[
                ["Velocity", `${compact(latest.velocity, 3)} km/s`],
                ["Altitude", `${compact(latest.altitude)} km`],
                ["Cabin Pressure", `${compact(latest.pressure, 2)} kPa`],
                ["Radiation", `${compact(latest.radiation, 3)} mSv/h`],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <span className="text-sm text-slate-400">{label}</span>
                  <span className="font-mono text-sm text-white">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="astra-panel p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-cyan-100">
                <Cpu className="h-5 w-5" />
                <h2 className="text-lg font-semibold">Subsystem Loadout</h2>
              </div>
              <span className="text-xs uppercase tracking-[0.2em] text-slate-500">{channel}</span>
            </div>
            <div className="h-[230px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={channelBars}>
                  <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(2, 8, 23, 0.94)",
                      border: "1px solid rgba(251, 191, 36, 0.32)",
                      borderRadius: 0,
                      color: "#e2e8f0",
                    }}
                  />
                  <Bar dataKey="value" fill="#22d3ee" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="astra-panel p-5">
            <div className="mb-4 flex items-center gap-2 text-emerald-100">
              <Antenna className="h-5 w-5" />
              <h2 className="text-lg font-semibold">Comms Stack</h2>
            </div>
            <div className="space-y-3">
              {[
                { icon: Radio, label: "S-BAND", value: `${compact(100 - latest.packetLoss * 4)}%` },
                { icon: BatteryCharging, label: "BATTERY", value: `${compact(latest.battery)}%` },
                { icon: Gauge, label: "OXYGEN", value: `${compact(latest.oxygen)}%` },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 border border-slate-700/70 bg-slate-950/60 p-3">
                  <Icon className="h-5 w-5 text-emerald-200" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-400">{label}</span>
                      <span className="font-mono text-white">{value}</span>
                    </div>
                    <div className="mt-2 h-1.5 bg-slate-800">
                      <div className="h-full bg-emerald-300" style={{ width: value }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="astra-panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Telemetry Trace</h2>
            <span className="text-xs uppercase tracking-[0.22em] text-slate-500">{points.length} buffered packets</span>
          </div>
          <div className="h-[170px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
                <XAxis dataKey="time" minTickGap={46} stroke="#64748b" tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    background: "rgba(2, 8, 23, 0.94)",
                    border: "1px solid rgba(52, 211, 153, 0.32)",
                    borderRadius: 0,
                    color: "#e2e8f0",
                  }}
                />
                <Line type="monotone" dataKey="battery" stroke="#34d399" dot={false} strokeWidth={2} />
                <Line type="monotone" dataKey="crewLoad" stroke="#fbbf24" dot={false} strokeWidth={2} />
                <Line type="monotone" dataKey="anomalyScore" stroke="#fb7185" dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </main>
    </div>
  );
}
