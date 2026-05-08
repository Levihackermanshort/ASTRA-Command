import type { Express, Response } from "express";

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

const clients = new Set<Response>();
const startTime = Date.now();
const history: TelemetryPoint[] = [];

let tick = 0;
let mode: MissionMode = "CRUISE";

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const round = (value: number, precision = 1) => {
  const scale = 10 ** precision;
  return Math.round(value * scale) / scale;
};

function selectMode(nextTick: number): MissionMode {
  if (nextTick % 97 > 84) return "BURN";
  if (nextTick % 131 > 118) return "SAFEHOLD";
  if (nextTick % 73 > 46) return "SCIENCE";
  return "CRUISE";
}

function buildPoint(): TelemetryPoint {
  tick += 1;
  mode = selectMode(tick);

  const phase = tick / 8;
  const burnBoost = mode === "BURN" ? 1 : 0;
  const safeholdDrag = mode === "SAFEHOLD" ? 1 : 0;
  const scienceLoad = mode === "SCIENCE" ? 1 : 0;
  const packetSpike = tick % 89 > 83 ? 1 : 0;

  const power = 71 + Math.sin(phase) * 5 + burnBoost * 18 + scienceLoad * 7 - safeholdDrag * 9;
  const temperature = 22 + Math.sin(phase * 1.7) * 4 + burnBoost * 11 + safeholdDrag * 3;
  const pressure = 101.2 + Math.sin(phase / 2) * 0.42 - safeholdDrag * 0.3;
  const signal = 93 + Math.cos(phase / 1.4) * 4 - packetSpike * 11 - safeholdDrag * 5;
  const radiation = 0.18 + Math.max(0, Math.sin(phase / 3)) * 0.25 + packetSpike * 0.11;
  const oxygen = 98.4 - Math.sin(phase / 2.5) * 0.6 - safeholdDrag * 0.4;
  const velocity = 7.64 + burnBoost * 0.38 + Math.sin(phase / 4) * 0.05;
  const altitude = 411 + Math.sin(phase / 5) * 6 + burnBoost * 2.4 - safeholdDrag * 1.8;
  const battery = 84 + Math.cos(phase / 2) * 5 - burnBoost * 7 + safeholdDrag * 4;
  const thermalLoad = clamp((temperature - 18) / 50 + burnBoost * 0.12, 0, 1);
  const packetLoss = clamp(0.8 + packetSpike * 5.5 + safeholdDrag * 1.2 - Math.cos(phase) * 0.5, 0, 12);
  const crewLoad = clamp(43 + scienceLoad * 16 + burnBoost * 21 + Math.sin(phase * 1.2) * 7, 20, 92);
  const anomalyScore = clamp(
    packetLoss * 4.2 + thermalLoad * 28 + radiation * 22 + safeholdDrag * 18,
    3,
    96
  );

  let event = "Nominal telemetry lock";
  if (mode === "BURN") event = "Vector trim burn in progress";
  if (mode === "SCIENCE") event = "Deep-field instrument sweep";
  if (mode === "SAFEHOLD") event = "Autonomous safehold envelope";
  if (packetSpike) event = "DSN packet jitter compensated";

  return {
    timestamp: new Date().toISOString(),
    tPlus: Math.floor((Date.now() - startTime) / 1000),
    mode,
    power: round(power),
    temperature: round(temperature),
    pressure: round(pressure, 2),
    signal: round(clamp(signal, 40, 99.8)),
    radiation: round(radiation, 3),
    oxygen: round(clamp(oxygen, 92, 100)),
    velocity: round(velocity, 3),
    altitude: round(altitude),
    battery: round(clamp(battery, 35, 99)),
    thermalLoad: round(thermalLoad, 3),
    packetLoss: round(packetLoss, 2),
    crewLoad: round(crewLoad),
    anomalyScore: round(anomalyScore),
    event,
  };
}

for (let i = 0; i < 90; i += 1) {
  history.push(buildPoint());
}

function publish(point: TelemetryPoint) {
  history.push(point);
  if (history.length > 180) history.shift();

  const payload = `event: telemetry\ndata: ${JSON.stringify(point)}\n\n`;
  clients.forEach(client => client.write(payload));
}

setInterval(() => publish(buildPoint()), 1500);

export function registerTelemetryRoutes(app: Express) {
  app.get("/api/telemetry/snapshot", (_req, res) => {
    res.json({
      source: "ASTRA server-side SSE simulator",
      cadenceMs: 1500,
      history,
      current: history.at(-1),
    });
  });

  app.get("/api/telemetry/stream", (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    res.write(`event: snapshot\ndata: ${JSON.stringify({ history, current: history.at(-1) })}\n\n`);
    clients.add(res);

    req.on("close", () => {
      clients.delete(res);
      res.end();
    });
  });
}
