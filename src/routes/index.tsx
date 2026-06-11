import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Activity, AlertTriangle, Battery, Bell, Car, ChevronRight, Cpu, Fuel,
  Gauge, Locate, Lock, MapPin, Navigation, Radio, Satellite, Search,
  ShieldAlert, ShieldCheck, Signal, Unlock, Wifi, Zap,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SENTINEL — Vehicle Tracking & Theft Prevention" },
      { name: "description", content: "Live GPS fleet tracking, geofencing, remote engine control and theft alerts." },
      { property: "og:title", content: "SENTINEL — IoT Vehicle Tracking" },
      { property: "og:description", content: "Live GPS fleet tracking, geofencing, remote engine control and theft alerts." },
    ],
  }),
  component: Dashboard,
});

type Status = "moving" | "idle" | "stolen";
type Vehicle = {
  id: string; plate: string; model: string; driver: string;
  status: Status; speed: number; battery: number; fuel: number;
  signal: number; lat: number; lng: number; lastSeen: string;
};

const VEHICLES: Vehicle[] = [
  { id: "VH-014", plate: "MH-12 KX 4471", model: "Tata Nexon EV", driver: "A. Mehta", status: "moving", speed: 64, battery: 82, fuel: 71, signal: 92, lat: 18.52, lng: 73.85, lastSeen: "now" },
  { id: "VH-027", plate: "KA-03 BN 1208", model: "Mahindra XUV700", driver: "R. Khanna", status: "stolen", speed: 118, battery: 44, fuel: 38, signal: 67, lat: 12.97, lng: 77.59, lastSeen: "12s" },
  { id: "VH-009", plate: "DL-08 CM 0921", model: "Hyundai Creta", driver: "P. Singh", status: "idle", speed: 0, battery: 96, fuel: 88, signal: 88, lat: 28.61, lng: 77.20, lastSeen: "2m" },
  { id: "VH-032", plate: "TN-22 AL 3390", model: "Maruti Brezza", driver: "S. Iyer", status: "moving", speed: 47, battery: 73, fuel: 54, signal: 81, lat: 13.08, lng: 80.27, lastSeen: "now" },
  { id: "VH-041", plate: "GJ-05 RR 7715", model: "Kia Seltos", driver: "N. Desai", status: "idle", speed: 0, battery: 61, fuel: 42, signal: 74, lat: 21.17, lng: 72.83, lastSeen: "5m" },
];

function Dashboard() {
  const [selectedId, setSelectedId] = useState("VH-027");
  const [liveVehicle, setLiveVehicle] = useState<any>(null);
 const selected = useMemo(() => {
  if (liveVehicle) {
    return {
      id: liveVehicle.id,
      plate: liveVehicle.plate,
      model: liveVehicle.model,
      driver: "Live Vehicle",
      status: liveVehicle.status,
      speed: liveVehicle.speed,
      battery: liveVehicle.battery,
      fuel: liveVehicle.fuel,
      signal: liveVehicle.signal,
      lat: liveVehicle.lat,
      lng: liveVehicle.lng,
      lastSeen: "LIVE"
    };
  }

  return VEHICLES.find(v => v.id === selectedId)!;
}, [selectedId, liveVehicle]);
  const [engineLocked, setEngineLocked] = useState(selected.status === "stolen");
  const [speed, setSpeed] = useState(selected.speed);
  useEffect(() => {
  const fetchVehicle = async () => {
    try {
      const response = await fetch("http://localhost:5050/vehicle")
      const data = await response.json();

      setLiveVehicle(data);

      console.log("LIVE DATA:", data);
    } catch (error) {
      console.error("API Error:", error);
    }
  };

  fetchVehicle();

  const timer = setInterval(fetchVehicle, 2000);

  return () => clearInterval(timer);
}, []);

  useEffect(() => {
  if (liveVehicle) {
    setEngineLocked(liveVehicle.status === "stolen");
    setSpeed(liveVehicle.speed);
  }
}, [liveVehicle]);

  useEffect(() => {
  const t = setInterval(() => {
    setSpeed((s: number) => {
      if (engineLocked) return Math.max(0, s - 6);

      const target = selected.speed;

      return s + (target - s) * 0.15 + (Math.random() - 0.5) * 3;
    });
  }, 700);

  return () => clearInterval(t);
}, [engineLocked, selected]);

  return (
    <div className="min-h-screen">
      <TopBar />
      <main className="mx-auto grid max-w-[1480px] gap-4 px-4 pb-10 pt-4 lg:grid-cols-[260px_minmax(0,1fr)_340px]">
        <SidebarNav />
        <section className="grid gap-4">
          <KPIs />
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
            <MapPanel selected={selected} engineLocked={engineLocked} />
            <div className="grid gap-4">
              <SpeedGauge speed={speed} max={180} />
              <EngineControl locked={engineLocked} onToggle={() => setEngineLocked(v => !v)} status={selected.status} />
            </div>
          </div>
          <VehicleList selectedId={selectedId} onSelect={setSelectedId} />
        </section>
        <aside className="grid gap-4">
          <VehicleDetails v={selected} />
          <AlertsPanel />
        </aside>
      </main>
    </div>
  );
}

/* ───────── Top bar ───────── */
function TopBar() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1480px] items-center gap-4 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="relative grid h-10 w-10 place-items-center rounded-xl bg-foreground text-background neon-ring">
            <Satellite className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-muted-foreground">IoT · Fleet OS</div>
            <div className="text-lg font-bold tracking-tight">SENTINEL<span className="neon-text">.</span></div>
          </div>
        </div>
        <div className="relative ml-4 hidden flex-1 md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            placeholder="Search plate, driver, geofence…"
            className="h-10 w-full rounded-xl border border-border bg-card/60 pl-10 pr-4 text-sm outline-none transition focus:border-[color:var(--neon-blue)] focus:ring-2 focus:ring-[color:var(--neon-blue)]/30"
          />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Pill icon={<Wifi className="h-3.5 w-3.5" />} label="Online" tone="success" />
          <Pill icon={<Radio className="h-3.5 w-3.5" />} label="MQTT 12ms" tone="info" />
          <button className="relative grid h-10 w-10 place-items-center rounded-xl border border-border bg-card hover:bg-accent">
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[color:var(--destructive)]" />
          </button>
          <div className="ml-1 hidden items-center gap-2 rounded-xl border border-border bg-card px-2 py-1.5 sm:flex">
            <div className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-[color:var(--neon-blue)] to-[color:var(--neon)] text-xs font-bold text-background">OP</div>
            <div className="pr-2 text-xs leading-tight">
              <div className="font-semibold">Ops Center</div>
              <div className="text-muted-foreground">Admin · Mumbai</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function Pill({ icon, label, tone = "info" }: { icon: React.ReactNode; label: string; tone?: "info" | "success" | "warn" | "danger" }) {
  const tones = {
    info: "text-[color:var(--neon-blue)] bg-[color:var(--neon-blue)]/10 border-[color:var(--neon-blue)]/30",
    success: "text-[oklch(0.45_0.18_150)] bg-[color:var(--neon)]/15 border-[color:var(--neon)]/35",
    warn: "text-[color:var(--warning-foreground)] bg-[color:var(--warning)]/20 border-[color:var(--warning)]/40",
    danger: "text-[color:var(--destructive)] bg-[color:var(--destructive)]/10 border-[color:var(--destructive)]/30",
  } as const;
  return (
    <span className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] tracking-wider sm:inline-flex ${tones[tone]}`}>
      {icon}{label}
    </span>
  );
}

/* ───────── Sidebar ───────── */
function SidebarNav() {
  const items = [
    { icon: Activity, label: "Live Ops", active: true },
    { icon: Car, label: "Fleet" },
    { icon: MapPin, label: "Geofences" },
    { icon: ShieldAlert, label: "Theft Alerts", badge: "3" },
    { icon: Gauge, label: "Telemetry" },
    { icon: Cpu, label: "Devices" },
  ];
  return (
    <aside className="hidden lg:block">
      <div className="glass-card sticky top-[76px] rounded-2xl p-3">
        <div className="px-2 pb-2 pt-1 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Workspace</div>
        <nav className="grid gap-1">
          {items.map(({ icon: Icon, label, active, badge }) => (
            <button key={label} className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? "bg-foreground text-background" : "text-foreground/80 hover:bg-accent"}`}>
              <Icon className="h-4 w-4" />
              <span className="flex-1 text-left">{label}</span>
              {badge && <span className="rounded-md bg-[color:var(--destructive)] px-1.5 py-0.5 text-[10px] font-bold text-white">{badge}</span>}
              {active && <ChevronRight className="h-4 w-4" />}
            </button>
          ))}
        </nav>
        <div className="mt-4 rounded-xl border border-border/80 bg-gradient-to-br from-[color:var(--neon)]/15 to-[color:var(--neon-blue)]/10 p-3">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            <Zap className="h-3 w-3" /> System Health
          </div>
          <div className="mt-2 text-2xl font-bold">99.97%</div>
          <div className="text-xs text-muted-foreground">214 devices reporting</div>
        </div>
      </div>
    </aside>
  );
}

/* ───────── KPIs ───────── */
function KPIs() {
  const cards = [
    { label: "Active Vehicles", value: "187", delta: "+4", tone: "info", icon: Car },
    { label: "Moving Now", value: "112", delta: "60%", tone: "success", icon: Navigation },
    { label: "Geofence Events", value: "23", delta: "today", tone: "warn", icon: MapPin },
    { label: "Theft Alerts", value: "03", delta: "live", tone: "danger", icon: ShieldAlert },
  ] as const;
  const toneMap = {
    info: "from-[color:var(--neon-blue)]/20",
    success: "from-[color:var(--neon)]/25",
    warn: "from-[color:var(--warning)]/30",
    danger: "from-[color:var(--destructive)]/20",
  };
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(c => (
        <div key={c.label} className={`glass-card relative overflow-hidden rounded-2xl p-4`}>
          <div className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${toneMap[c.tone]} to-transparent blur-2xl`} />
          <div className="flex items-center justify-between">
            <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{c.label}</div>
            <c.icon className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="mt-2 flex items-end justify-between">
            <div className="text-3xl font-bold tracking-tight">{c.value}</div>
            <div className="rounded-md border border-border bg-card/70 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">{c.delta}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ───────── Map ───────── */
function MapPanel({ selected, engineLocked }: { selected: Vehicle; engineLocked: boolean }) {
  return (
    <div className="glass-card relative overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 animate-pulse rounded-full bg-[color:var(--neon)]" />
          <div className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Live Tracking</div>
          <span className="text-sm font-semibold">{selected.plate}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {["Map", "Satellite", "Traffic"].map((t, i) => (
            <button key={t} className={`rounded-lg px-2.5 py-1 text-xs font-medium ${i === 0 ? "bg-foreground text-background" : "border border-border bg-card/60 hover:bg-accent"}`}>{t}</button>
          ))}
        </div>
      </div>

      <div className="relative h-[440px] grid-bg">
        {/* faux road lines */}
        <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 800 440">
          <defs>
            <linearGradient id="route" x1="0" x2="1">
              <stop offset="0%" stopColor="oklch(0.7 0.18 220)" />
              <stop offset="100%" stopColor="oklch(0.82 0.24 145)" />
            </linearGradient>
          </defs>
          <path d="M40,380 C 200,360 220,180 420,200 S 700,120 760,60" stroke="oklch(0.85 0.02 220)" strokeWidth="22" fill="none" strokeLinecap="round" opacity="0.55" />
          <path d="M40,380 C 200,360 220,180 420,200 S 700,120 760,60" stroke="url(#route)" strokeWidth="4" fill="none" strokeLinecap="round" strokeDasharray="10 6" style={{ animation: "dash 1.8s linear infinite" }} />
          <path d="M120,40 C 260,90 280,260 480,300 S 720,360 780,400" stroke="oklch(0.88 0.015 220)" strokeWidth="14" fill="none" strokeLinecap="round" opacity="0.5" />
          <path d="M0,240 L800,260" stroke="oklch(0.88 0.015 220)" strokeWidth="10" opacity="0.4" />

          {/* Geofence circle */}
          <circle cx="500" cy="220" r="120" fill="oklch(0.82 0.24 145 / 0.10)" stroke="oklch(0.7 0.22 145)" strokeWidth="2" strokeDasharray="6 6" />
          <text x="500" y="100" textAnchor="middle" fontFamily="JetBrains Mono" fontSize="10" fill="oklch(0.4 0.15 150)" letterSpacing="2">GEOFENCE · ZONE-A</text>
        </svg>

        {/* Vehicle pins */}
        <Pin x="62%" y="46%" status="stolen" label={selected.plate} primary />
        <Pin x="22%" y="78%" status="moving" />
        <Pin x="84%" y="22%" status="idle" />
        <Pin x="40%" y="36%" status="moving" />

        {/* Compass / scale */}
        <div className="absolute right-4 top-4 grid gap-2">
          <button className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-card/80 backdrop-blur hover:bg-accent">+</button>
          <button className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-card/80 backdrop-blur hover:bg-accent">−</button>
          <button className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-card/80 backdrop-blur hover:bg-accent"><Locate className="h-4 w-4" /></button>
        </div>
        <div className="absolute bottom-4 left-4 rounded-xl border border-border bg-card/80 px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground backdrop-blur">
          18.5204° N · 73.8567° E · 200m
        </div>
        {engineLocked && (
          <div className="absolute bottom-4 right-4 flex items-center gap-2 rounded-xl border border-[color:var(--destructive)]/40 bg-[color:var(--destructive)]/10 px-3 py-2 text-xs font-semibold text-[color:var(--destructive)] backdrop-blur">
            <Lock className="h-3.5 w-3.5" /> Engine immobilized
          </div>
        )}
      </div>
    </div>
  );
}

function Pin({ x, y, status, label, primary }: { x: string; y: string; status: Status; label?: string; primary?: boolean }) {
  const color = status === "stolen" ? "var(--destructive)" : status === "moving" ? "var(--neon)" : "var(--neon-blue)";
  return (
    <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: x, top: y }}>
      <div className="relative grid place-items-center">
        {primary && (
          <span className="absolute h-10 w-10 rounded-full" style={{ background: `color-mix(in oklab, ${color} 50%, transparent)`, animation: "pulse-ring 1.6s ease-out infinite" }} />
        )}
        <div className="relative grid h-9 w-9 place-items-center rounded-full border-2 border-background shadow-lg" style={{ background: `color-mix(in oklab, ${color} 90%, white)` }}>
          <Car className="h-4 w-4 text-background" />
        </div>
        {label && (
          <div className="mt-1 whitespace-nowrap rounded-md border border-border bg-card/90 px-2 py-0.5 font-mono text-[10px] backdrop-blur">
            {label}
          </div>
        )}
      </div>
    </div>
  );
}

/* ───────── Speed gauge ───────── */
function SpeedGauge({ speed, max }: { speed: number; max: number }) {
  const pct = Math.min(1, Math.max(0, speed / max));
  const angle = -120 + pct * 240; // -120..120
  const r = 86;
  const cx = 110, cy = 110;
  const rad = (deg: number) => (deg - 90) * (Math.PI / 180);
  const arc = (startDeg: number, endDeg: number) => {
    const s = { x: cx + r * Math.cos(rad(startDeg)), y: cy + r * Math.sin(rad(startDeg)) };
    const e = { x: cx + r * Math.cos(rad(endDeg)), y: cy + r * Math.sin(rad(endDeg)) };
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
  };
  return (
    <div className="glass-card rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <div className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Speed</div>
        <div className="rounded-md border border-border bg-card/70 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">km/h</div>
      </div>
      <div className="relative mx-auto mt-2 h-[220px] w-[220px]">
        <svg viewBox="0 0 220 220" className="h-full w-full">
          <defs>
            <linearGradient id="gaugeGrad" x1="0" x2="1">
              <stop offset="0%" stopColor="oklch(0.7 0.18 220)" />
              <stop offset="60%" stopColor="oklch(0.82 0.24 145)" />
              <stop offset="100%" stopColor="oklch(0.65 0.24 30)" />
            </linearGradient>
          </defs>
          <path d={arc(-30, 210)} stroke="oklch(0.92 0.01 220)" strokeWidth="14" fill="none" strokeLinecap="round" />
          <path d={arc(-30, -30 + pct * 240)} stroke="url(#gaugeGrad)" strokeWidth="14" fill="none" strokeLinecap="round" />
          {/* ticks */}
          {Array.from({ length: 9 }).map((_, i) => {
            const a = -120 + (i * 240) / 8;
            const x1 = cx + (r - 18) * Math.cos(rad(a));
            const y1 = cy + (r - 18) * Math.sin(rad(a));
            const x2 = cx + (r - 4) * Math.cos(rad(a));
            const y2 = cy + (r - 4) * Math.sin(rad(a));
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="oklch(0.5 0.02 240)" strokeWidth="1.5" opacity="0.5" />;
          })}
          {/* needle */}
          <g style={{ transformOrigin: `${cx}px ${cy}px`, transform: `rotate(${angle}deg)`, transition: "transform 0.5s cubic-bezier(.2,.8,.2,1)" }}>
            <line x1={cx} y1={cy} x2={cx} y2={cy - r + 10} stroke="oklch(0.2 0.04 240)" strokeWidth="3" strokeLinecap="round" />
            <circle cx={cx} cy={cy} r="8" fill="oklch(0.2 0.04 240)" />
            <circle cx={cx} cy={cy} r="3" fill="oklch(0.82 0.24 145)" />
          </g>
        </svg>
        <div className="absolute inset-0 grid place-items-center pt-10">
          <div className="text-center">
            <div className="font-mono text-5xl font-bold tabular-nums tracking-tight">{Math.round(speed)}</div>
            <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">limit 80 · avg 52</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────── Engine control ───────── */
function EngineControl({ locked, onToggle, status }: { locked: boolean; onToggle: () => void; status: Status }) {
  return (
    <div className="glass-card rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Engine Control</div>
          <div className="mt-0.5 text-sm font-semibold">
            {locked ? <span className="text-[color:var(--destructive)]">Immobilized</span> : <span className="text-[oklch(0.45_0.18_150)]">Operational</span>}
          </div>
        </div>
        {status === "stolen" && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[color:var(--destructive)]/40 bg-[color:var(--destructive)]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[color:var(--destructive)]">
            <AlertTriangle className="h-3 w-3" /> Theft
          </span>
        )}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          onClick={() => !locked && onToggle()}
          className={`group relative overflow-hidden rounded-xl border px-3 py-4 text-left transition ${locked ? "border-[color:var(--destructive)]/50 bg-[color:var(--destructive)]/10" : "border-border bg-card hover:border-[color:var(--destructive)]/40"}`}
        >
          <Lock className={`h-5 w-5 ${locked ? "text-[color:var(--destructive)]" : ""}`} />
          <div className="mt-2 text-sm font-bold">LOCK</div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Cut ignition</div>
        </button>
        <button
          onClick={() => locked && onToggle()}
          className={`relative overflow-hidden rounded-xl border px-3 py-4 text-left transition ${!locked ? "border-[color:var(--neon)]/60 bg-[color:var(--neon)]/15 neon-ring" : "border-border bg-card hover:border-[color:var(--neon)]/50"}`}
        >
          <Unlock className={`h-5 w-5 ${!locked ? "text-[oklch(0.45_0.18_150)]" : ""}`} />
          <div className="mt-2 text-sm font-bold">UNLOCK</div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Resume drive</div>
        </button>
      </div>
      <div className="mt-3 flex items-center justify-between rounded-xl border border-border bg-card/60 px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        <span>Last cmd · 00:00:12</span>
        <span className="text-[oklch(0.45_0.18_150)]">ACK ✓</span>
      </div>
    </div>
  );
}

/* ───────── Vehicle list ───────── */
function VehicleList({ selectedId, onSelect }: { selectedId: string; onSelect: (id: string) => void }) {
  return (
    <div className="glass-card rounded-2xl">
      <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
        <div className="flex items-center gap-2">
          <Car className="h-4 w-4 text-muted-foreground" />
          <div className="font-semibold">Fleet</div>
          <span className="rounded-md bg-accent px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">{VEHICLES.length}</span>
        </div>
        <div className="flex gap-1.5">
          {["All", "Moving", "Idle", "Alerts"].map((t, i) => (
            <button key={t} className={`rounded-lg px-2.5 py-1 text-xs ${i === 0 ? "bg-foreground text-background" : "border border-border bg-card/60 hover:bg-accent"}`}>{t}</button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-accent/50 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            <tr>
              <Th>Vehicle</Th><Th>Status</Th><Th>Speed</Th><Th>Fuel</Th><Th>Battery</Th><Th>Signal</Th><Th>Last</Th>
            </tr>
          </thead>
          <tbody>
            {VEHICLES.map(v => (
              <tr key={v.id} onClick={() => onSelect(v.id)} className={`cursor-pointer border-t border-border/70 transition hover:bg-accent/50 ${selectedId === v.id ? "bg-accent/70" : ""}`}>
                <td className="px-4 py-3">
                  <div className="font-semibold">{v.plate}</div>
                  <div className="text-xs text-muted-foreground">{v.model} · {v.driver}</div>
                </td>
                <td className="px-4 py-3"><StatusChip s={v.status} /></td>
                <td className="px-4 py-3 font-mono tabular-nums">{v.speed} <span className="text-xs text-muted-foreground">km/h</span></td>
                <td className="px-4 py-3"><Meter v={v.fuel} tone="warn" /></td>
                <td className="px-4 py-3"><Meter v={v.battery} tone="success" /></td>
                <td className="px-4 py-3"><Bars v={v.signal} /></td>
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{v.lastSeen}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const Th = ({ children }: { children: React.ReactNode }) => <th className="px-4 py-2.5 text-left font-medium">{children}</th>;

function StatusChip({ s }: { s: Status }) {
  const map = {
    moving: { dot: "var(--neon)", text: "Moving", cls: "text-[oklch(0.45_0.18_150)] bg-[color:var(--neon)]/15 border-[color:var(--neon)]/35" },
    idle: { dot: "var(--neon-blue)", text: "Idle", cls: "text-[color:var(--neon-blue)] bg-[color:var(--neon-blue)]/10 border-[color:var(--neon-blue)]/30" },
    stolen: { dot: "var(--destructive)", text: "Stolen", cls: "text-[color:var(--destructive)] bg-[color:var(--destructive)]/10 border-[color:var(--destructive)]/30" },
  }[s];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${map.cls}`}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: `color-mix(in oklab, ${map.dot} 90%, white)` }} />
      {map.text}
    </span>
  );
}

function Meter({ v, tone }: { v: number; tone: "success" | "warn" }) {
  const c = tone === "success" ? "var(--neon)" : "var(--warning)";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-accent">
        <div className="h-full rounded-full" style={{ width: `${v}%`, background: `color-mix(in oklab, ${c} 85%, white)` }} />
      </div>
      <span className="font-mono text-xs tabular-nums text-muted-foreground">{v}%</span>
    </div>
  );
}

function Bars({ v }: { v: number }) {
  const bars = 4;
  const active = Math.round((v / 100) * bars);
  return (
    <div className="flex items-end gap-0.5">
      {Array.from({ length: bars }).map((_, i) => (
        <span key={i} className="w-1 rounded-sm" style={{ height: 4 + i * 3, background: i < active ? "oklch(0.7 0.18 220)" : "oklch(0.88 0.01 220)" }} />
      ))}
    </div>
  );
}

/* ───────── Vehicle details ───────── */
function VehicleDetails({ v }: { v: Vehicle }) {
  return (
    <div className="glass-card rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <div className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Vehicle · {v.id}</div>
        <StatusChip s={v.status} />
      </div>
      <div className="mt-2">
        <div className="text-lg font-bold tracking-tight">{v.model}</div>
        <div className="font-mono text-xs text-muted-foreground">{v.plate} · {v.driver}</div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Stat icon={Battery} label="Battery" value={`${v.battery}%`} />
        <Stat icon={Fuel} label="Fuel" value={`${v.fuel}%`} />
        <Stat icon={Signal} label="Signal" value={`${v.signal}%`} />
        <Stat icon={Gauge} label="Odometer" value="48,210 km" />
      </div>
      <div className="mt-4 rounded-xl border border-border bg-card/60 p-3">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          <ShieldCheck className="h-3 w-3" /> Geofence · ZONE-A
        </div>
        <div className="mt-1.5 text-sm">
          Vehicle is <span className="font-semibold text-[color:var(--destructive)]">outside</span> assigned zone by <span className="font-mono">2.4 km</span>
        </div>
        <div className="mt-2 flex gap-1.5">
          <button className="flex-1 rounded-lg bg-foreground py-1.5 text-xs font-medium text-background">View on map</button>
          <button className="flex-1 rounded-lg border border-border bg-card py-1.5 text-xs font-medium hover:bg-accent">Edit zone</button>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card/60 px-3 py-2.5">
      <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        <Icon className="h-3 w-3" /> {label}
      </div>
      <div className="mt-0.5 text-sm font-semibold tabular-nums">{value}</div>
    </div>
  );
}

/* ───────── Alerts ───────── */
const ALERTS = [
  { tone: "danger", icon: ShieldAlert, title: "Theft attempt detected", body: "VH-027 · Ignition started without key fob.", time: "12s ago" },
  { tone: "warn", icon: MapPin, title: "Geofence exit", body: "VH-027 left ZONE-A · Bengaluru East.", time: "1m ago" },
  { tone: "info", icon: Gauge, title: "Overspeed warning", body: "VH-014 at 64km/h in 40km/h zone.", time: "4m ago" },
  { tone: "success", icon: ShieldCheck, title: "Engine locked remotely", body: "VH-041 immobilized by Ops.", time: "11m ago" },
] as const;

function AlertsPanel() {
  const toneCls = {
    danger: "border-[color:var(--destructive)]/40 bg-[color:var(--destructive)]/10 text-[color:var(--destructive)]",
    warn: "border-[color:var(--warning)]/50 bg-[color:var(--warning)]/20 text-[color:var(--warning-foreground)]",
    info: "border-[color:var(--neon-blue)]/35 bg-[color:var(--neon-blue)]/10 text-[color:var(--neon-blue)]",
    success: "border-[color:var(--neon)]/40 bg-[color:var(--neon)]/15 text-[oklch(0.45_0.18_150)]",
  };
  return (
    <div className="glass-card rounded-2xl">
      <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4" />
          <div className="font-semibold">Alerts</div>
        </div>
        <button className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground hover:text-foreground">Mark all read</button>
      </div>
      <ul className="divide-y divide-border/70">
        {ALERTS.map((a, i) => (
          <li key={i} className="flex gap-3 px-4 py-3">
            <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border ${toneCls[a.tone]}`}>
              <a.icon className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <div className="truncate text-sm font-semibold">{a.title}</div>
                <div className="shrink-0 font-mono text-[10px] text-muted-foreground">{a.time}</div>
              </div>
              <div className="text-xs text-muted-foreground">{a.body}</div>
            </div>
          </li>
        ))}
      </ul>
      <div className="border-t border-border/70 p-3">
        <button className="w-full rounded-xl bg-foreground py-2 text-sm font-medium text-background">Open Incident Center</button>
      </div>
    </div>
  );
}
