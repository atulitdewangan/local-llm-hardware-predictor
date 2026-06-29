/* eslint-disable react/jsx-no-inline-styles */

import { useState, useMemo } from "react";
import {
  Cpu,
  Zap,
  HardDrive,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Activity,
  ChevronDown,
  Info,
  Settings2,
  Layers,
  Brain,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

type Status = "fits" | "partial" | "oom";

// ─── Data ────────────────────────────────────────────────────────────────────

const GPU_GROUPS = [
  {
    label: "RTX",
    gpus: [
      { name: "RTX 2050", vram: 4, bandwidth: 160 },
      { name: "RTX 2060", vram: 6, bandwidth: 240 },
      { name: "RTX 2060 Super", vram: 8, bandwidth: 336 },
      { name: "RTX 2070", vram: 8, bandwidth: 336 },
      { name: "RTX 2070 Super", vram: 8, bandwidth: 448 },
      { name: "RTX 2080", vram: 8, bandwidth: 448 },
      { name: "RTX 2080 Super", vram: 8, bandwidth: 496 },
      { name: "RTX 2080 Ti", vram: 11, bandwidth: 616 },
      { name: "RTX 3050", vram: 8, bandwidth: 224 },
      { name: "RTX 3050 Ti", vram: 8, bandwidth: 288 },
      { name: "RTX 3060", vram: 12, bandwidth: 360 },
      { name: "RTX 3060 Ti", vram: 8, bandwidth: 448 },
      { name: "RTX 3070", vram: 8, bandwidth: 448 },
      { name: "RTX 3070 Ti", vram: 8, bandwidth: 608 },
      { name: "RTX 3080", vram: 10, bandwidth: 760 },
      { name: "RTX 3080 Ti", vram: 12, bandwidth: 912 },
      { name: "RTX 3090", vram: 24, bandwidth: 936 },
      { name: "RTX 3090 Ti", vram: 24, bandwidth: 1008 },
      { name: "RTX 4050", vram: 6, bandwidth: 192 },
      { name: "RTX 4060", vram: 8, bandwidth: 272 },
      { name: "RTX 4060 Ti", vram: 8, bandwidth: 288 },
      { name: "RTX 4070", vram: 12, bandwidth: 504 },
      { name: "RTX 4070 Super", vram: 12, bandwidth: 504 },
      { name: "RTX 4070 Ti", vram: 12, bandwidth: 672 },
      { name: "RTX 4070 Ti Super", vram: 16, bandwidth: 672 },
      { name: "RTX 4080", vram: 16, bandwidth: 736 },
      { name: "RTX 4080 Super", vram: 16, bandwidth: 736 },
      { name: "RTX 4090", vram: 24, bandwidth: 1008 },
      { name: "L40S", vram: 48, bandwidth: 864 },
    ],
  },
  {
    label: "Apple",
    gpus: [
      { name: "Mac M1 Max 64GB", vram: 64, bandwidth: 400 },
      { name: "Mac M1 Pro 16GB", vram: 16, bandwidth: 200 },
      { name: "Mac M2 Max 96GB", vram: 96, bandwidth: 400 },
      { name: "Mac M2 Pro 16GB", vram: 16, bandwidth: 200 },
      { name: "Mac M3 Max 128GB", vram: 128, bandwidth: 400 },
      { name: "Mac M3 Pro 36GB", vram: 36, bandwidth: 150 },
      { name: "Mac M4 Max 128GB", vram: 128, bandwidth: 450 },
    ],
  },
  {
    label: "AMD",
    gpus: [
      { name: "RX 6600", vram: 8, bandwidth: 224 },
      { name: "RX 6700 XT", vram: 12, bandwidth: 384 },
      { name: "RX 7600", vram: 8, bandwidth: 288 },
      { name: "RX 7700 XT", vram: 12, bandwidth: 432 },
      { name: "RX 7800 XT", vram: 16, bandwidth: 624 },
      { name: "RX 7900 XT", vram: 20, bandwidth: 800 },
      { name: "RX 7900 XTX", vram: 24, bandwidth: 960 },
    ],
  },
  {
    label: "Other",
    gpus: [
      { name: "Intel Arc A380", vram: 6, bandwidth: 186 },
      { name: "Intel Arc A750", vram: 8, bandwidth: 256 },
      { name: "Intel Arc A770", vram: 16, bandwidth: 512 },
      { name: "Intel Arc B580", vram: 12, bandwidth: 384 },
      { name: "Intel Iris Xe", vram: 8, bandwidth: 128 },
    ],
  },
];

const GPUS = GPU_GROUPS.flatMap((group) => group.gpus.map((gpu) => ({ ...gpu, groupLabel: group.label })));

const MODELS = [
  {
    name: "Llama 3.1 / 3.2",
    sizes: [
      { label: "3B", params: 3 },
      { label: "8B", params: 8 },
      { label: "70B", params: 70 },
    ],
  },
  {
    name: "Qwen 2.5 / 3.5",
    sizes: [
      { label: "7B", params: 7 },
      { label: "14B", params: 14 },
      { label: "32B", params: 32 },
      { label: "72B", params: 72 },
    ],
  },
  {
    name: "Mistral / Mixtral",
    sizes: [
      { label: "7B", params: 7 },
      { label: "8x7B", params: 56 },
      { label: "8x22B", params: 176 },
    ],
  },
  {
    name: "DeepSeek R1",
    sizes: [
      { label: "1.5B", params: 1.5 },
      { label: "8B", params: 8 },
      { label: "14B", params: 14 },
      { label: "32B", params: 32 },
      { label: "70B", params: 70 },
    ],
  },
  {
    name: "Gemma 2 / 3",
    sizes: [
      { label: "2B", params: 2 },
      { label: "9B", params: 9 },
      { label: "27B", params: 27 },
    ],
  },
  {
    name: "Phi-3 / Phi-4",
    sizes: [
      { label: "3.8B", params: 3.8 },
      { label: "7B", params: 7 },
      { label: "14B", params: 14 },
    ],
  },
  {
    name: "Yi 1.5 / 2",
    sizes: [
      { label: "6B", params: 6 },
      { label: "9B", params: 9 },
      { label: "34B", params: 34 },
    ],
  },
  {
    name: "GLM-4 / ChatGLM",
    sizes: [
      { label: "6B", params: 6 },
      { label: "9B", params: 9 },
      { label: "32B", params: 32 },
    ],
  },
];

const QUANTIZATIONS = [
  { label: "Q2_K", bits: 2, description: "Smallest, lowest quality" },
  { label: "Q4_K_M", bits: 4, description: "Recommended balance", recommended: true },
  { label: "Q8_0", bits: 8, description: "Near-original quality" },
  { label: "FP16", bits: 16, description: "Full precision" },
];

const SYSTEM_RAM = 16;

// ─── Status Config ────────────────────────────────────────────────────────────

const STATUS_CFG = {
  fits: {
    label: "Fits in VRAM",
    sublabel: "Full GPU acceleration",
    hex: "#10b981",
    dim: "rgba(16,185,129,0.08)",
    border: "rgba(16,185,129,0.22)",
    text: "#34d399",
    Icon: CheckCircle2,
  },
  partial: {
    label: "Partial Offload",
    sublabel: "System RAM required — slow",
    hex: "#f59e0b",
    dim: "rgba(245,158,11,0.08)",
    border: "rgba(245,158,11,0.22)",
    text: "#fbbf24",
    Icon: AlertTriangle,
  },
  oom: {
    label: "Will Not Run",
    sublabel: "Insufficient total memory",
    hex: "#ef4444",
    dim: "rgba(239,68,68,0.08)",
    border: "rgba(239,68,68,0.22)",
    text: "#f87171",
    Icon: XCircle,
  },
};

// ─── Calculator ───────────────────────────────────────────────────────────────

function calcModelSizeGB(params: number, bits: number) {
  return params * (bits / 8) * 1.15;
}

function calcStatus(modelSize: number, vram: number): Status {
  if (modelSize <= vram) return "fits";
  if (modelSize <= vram + SYSTEM_RAM) return "partial";
  return "oom";
}

function calcTPS(bandwidth: number, modelSize: number, status: Status) {
  if (status === "oom") return 0;
  const base = bandwidth / modelSize;
  return status === "partial" ? base * 0.15 : base;
}

function buildBottleneck(
  status: Status,
  tps: number,
  modelSize: number,
  vram: number,
  bandwidth: number,
  modelName: string,
  sizeLabel: string,
  quantLabel: string
): string {
  const spare = (vram - modelSize).toFixed(1);
  const overflow = (modelSize - vram).toFixed(1);

  if (status === "fits") {
    if (tps >= 80)
      return `${modelName} ${sizeLabel} fits with ${spare} GB to spare. At ${tps.toFixed(0)} TPS, memory bandwidth is doing the heavy lifting — inference feels near-instant. You could safely upgrade to ${quantLabel === "Q4_K_M" ? "Q8_0" : "FP16"} for better output quality.`;
    if (tps >= 30)
      return `${modelName} ${sizeLabel} fits cleanly with ${spare} GB spare. ${tps.toFixed(0)} TPS is comfortable for interactive use. Bandwidth is your speed ceiling — a higher-bandwidth card would push this past 60+ TPS.`;
    return `${modelName} ${sizeLabel} fits in VRAM with ${spare} GB to spare, but low memory bandwidth limits speed to ${tps.toFixed(0)} TPS. This may feel sluggish on long outputs. A smaller parameter size would help significantly.`;
  }

  if (status === "partial") {
    const cheaper =
      quantLabel === "FP16" ? "Q8_0 or Q4_K_M" : quantLabel === "Q8_0" ? "Q4_K_M" : "Q2_K";
    return `${modelName} ${sizeLabel} overflows VRAM by ${overflow} GB, forcing ${overflow} GB into system RAM. Offloading kills throughput — only ${tps.toFixed(0)} TPS vs. full-VRAM performance. Switch to ${cheaper} quantization to fit entirely in VRAM and recover full speed.`;
  }

  const total = (vram + SYSTEM_RAM).toFixed(0);
  return `${modelName} ${sizeLabel} (${quantLabel}) needs ${modelSize.toFixed(1)} GB — exceeding ${total} GB total (${vram} GB VRAM + ${SYSTEM_RAM} GB system RAM). This cannot run. Try Q4_K_M or Q2_K quantization, or choose a smaller parameter count.`;
}

// ─── Shared Styles ────────────────────────────────────────────────────────────

const MONO: React.CSSProperties = {
  fontFamily: "'JetBrains Mono', 'Courier New', monospace",
};

const DISPLAY: React.CSSProperties = {
  fontFamily: "'Outfit', 'Inter', system-ui, sans-serif",
};

const BODY: React.CSSProperties = {
  fontFamily: "'Inter', system-ui, sans-serif",
};

const CARD: React.CSSProperties = {
  backgroundColor: "#0b0f1a",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 16,
  padding: 24,
};

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        ...MONO,
        fontSize: 10,
        letterSpacing: "0.1em",
        color: "#475569",
        textTransform: "uppercase",
        marginBottom: 10,
      }}
    >
      {children}
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [gpuIdx, setGpuIdx] = useState(0);
  const [customVRAM, setCustomVRAM] = useState(16);
  const [customBW, setCustomBW] = useState(500);
  const [modelIdx, setModelIdx] = useState(0);
  const [sizeIdx, setSizeIdx] = useState(1);
  const [quantIdx, setQuantIdx] = useState(1);

  const gpu = GPUS[gpuIdx];
  const vram = isCustomMode ? customVRAM : gpu.vram;
  const bandwidth = isCustomMode ? customBW : gpu.bandwidth;

  const model = MODELS[modelIdx];
  const safeSizeIdx = Math.min(sizeIdx, model.sizes.length - 1);
  const size = model.sizes[safeSizeIdx];
  const quant = QUANTIZATIONS[quantIdx];

  const modelSize = useMemo(() => calcModelSizeGB(size.params, quant.bits), [size.params, quant.bits]);
  const status = useMemo(() => calcStatus(modelSize, vram), [modelSize, vram]);
  const tps = useMemo(() => calcTPS(bandwidth, modelSize, status), [bandwidth, modelSize, status]);
  const cfg = STATUS_CFG[status];

  const totalMemBar = vram + SYSTEM_RAM;
  const vramDivPct = (vram / totalMemBar) * 100;
  const modelFillPct = Math.min((modelSize / totalMemBar) * 100, 100);
  const greenStop =
    status === "partial" && modelFillPct > 0
      ? ((vramDivPct / modelFillPct) * 100).toFixed(1)
      : "100";

  const barGradient =
    status === "fits"
      ? "linear-gradient(90deg, #059669 0%, #10b981 100%)"
      : status === "partial"
        ? `linear-gradient(90deg, #10b981 0%, #10b981 ${greenStop}%, #f59e0b ${greenStop}%, #f59e0b 100%)`
        : "linear-gradient(90deg, #b91c1c 0%, #ef4444 100%)";

  const bottleneck = useMemo(
    () =>
      buildBottleneck(
        status,
        tps,
        modelSize,
        vram,
        bandwidth,
        model.name,
        size.label,
        quant.label
      ),
    [status, tps, modelSize, vram, bandwidth, model.name, size.label, quant.label]
  );

  const handleModelChange = (idx: number) => {
    setModelIdx(idx);
    setSizeIdx(0);
  };

  const tpsColor =
    status === "oom"
      ? "#1e293b"
      : tps >= 50
        ? "#34d399"
        : tps >= 20
          ? "#fbbf24"
          : "#f87171";

  const speedBands = [
    { range: "< 5", label: "Unusable", lo: 0, hi: 5, bad: true },
    { range: "5–20", label: "Slow", lo: 5, hi: 20, bad: false },
    { range: "20–50", label: "Usable", lo: 20, hi: 50, bad: false },
    { range: "50+", label: "Fast", lo: 50, hi: Infinity, bad: false },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#060a12",
        color: "#e2e8f0",
        ...BODY,
      }}
    >
      {/* Ambient background glow */}
      <div
        aria-hidden
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          backgroundImage:
            "radial-gradient(ellipse 60% 50% at 15% 40%, rgba(139,92,246,0.08) 0%, transparent 70%), radial-gradient(ellipse 50% 40% at 85% 15%, rgba(16,185,129,0.06) 0%, transparent 70%)",
        }}
      />

      {/* ── Header ── */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          backgroundColor: "rgba(6,10,18,0.88)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "0 24px",
            height: 56,
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: "linear-gradient(135deg, #7c3aed 0%, #059669 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Brain style={{ width: 16, height: 16, color: "white" }} />
          </div>
          <span style={{ ...DISPLAY, fontWeight: 700, fontSize: 14, color: "#94a3b8" }}>
            LocalLLM
          </span>
          <div style={{ width: 1, height: 16, backgroundColor: "rgba(255,255,255,0.1)", flexShrink: 0 }} />
          <span style={{ ...MONO, fontSize: 11, color: "#334155" }}>Hardware Predictor</span>
          {/* Live status pill */}
          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "5px 12px",
              borderRadius: 20,
              backgroundColor: cfg.dim,
              border: `1px solid ${cfg.border}`,
              transition: "all 0.35s ease",
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                backgroundColor: cfg.hex,
                boxShadow: `0 0 8px ${cfg.hex}`,
                transition: "background-color 0.35s",
              }}
            />
            <span style={{ ...MONO, fontSize: 11, color: cfg.text, transition: "color 0.35s" }}>
              {cfg.label}
            </span>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section
        style={{ maxWidth: 1280, margin: "0 auto", padding: "52px 24px 36px" }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "5px 14px",
            borderRadius: 20,
            backgroundColor: "rgba(139,92,246,0.1)",
            border: "1px solid rgba(139,92,246,0.22)",
            marginBottom: 22,
          }}
        >
          <Activity style={{ width: 12, height: 12, color: "#a78bfa", flexShrink: 0 }} />
          <span style={{ ...MONO, fontSize: 11, color: "#a78bfa" }}>
            LLM inference is memory-bandwidth bound, not compute-bound
          </span>
        </div>
        <h1
          style={{
            ...DISPLAY,
            fontSize: "clamp(28px, 4.5vw, 52px)",
            fontWeight: 800,
            letterSpacing: "-0.03em",
            lineHeight: 1.1,
            marginBottom: 16,
          }}
        >
          Can I Run It?
          <span
            style={{
              display: "block",
              marginTop: 6,
              backgroundImage: "linear-gradient(92deg, #8b5cf6 0%, #34d399 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Local LLM Predictor
          </span>
        </h1>
        <p style={{ fontSize: 15, lineHeight: 1.75, color: "#64748b", maxWidth: 520 }}>
          Your GPU&apos;s{" "}
          <span style={{ color: "#94a3b8" }}>VRAM capacity</span> determines what models
          fit. Its{" "}
          <span style={{ color: "#94a3b8" }}>memory bandwidth</span> determines how fast
          they run. Configure below for an instant prediction.
        </p>
      </section>

      {/* ── Main Grid ── */}
      <main
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "0 24px 80px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 460px), 1fr))",
          gap: 20,
          alignItems: "start",
        }}
      >
        {/* ━━ LEFT COLUMN ━━ */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* ── Hardware Card ── */}
          <div style={CARD}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 22,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    backgroundColor: "rgba(139,92,246,0.12)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Cpu style={{ width: 14, height: 14, color: "#8b5cf6" }} />
                </div>
                <span style={{ ...DISPLAY, fontWeight: 600, fontSize: 15, color: "#e2e8f0" }}>
                  Hardware Specs
                </span>
              </div>
              <button
                onClick={() => setIsCustomMode(!isCustomMode)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 12px",
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 500,
                  ...MONO,
                  backgroundColor: isCustomMode
                    ? "rgba(139,92,246,0.12)"
                    : "rgba(255,255,255,0.04)",
                  border: `1px solid ${isCustomMode ? "rgba(139,92,246,0.3)" : "rgba(255,255,255,0.08)"}`,
                  color: isCustomMode ? "#a78bfa" : "#64748b",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                <Settings2 style={{ width: 12, height: 12 }} />
                {isCustomMode ? "Custom" : "Preset"}
              </button>
            </div>

            {!isCustomMode ? (
              <div>
                <SectionLabel>Select GPU</SectionLabel>
                <div style={{ position: "relative", marginBottom: 18 }}>
                  <select
                    value={gpuIdx}
                    onChange={(e) => setGpuIdx(Number(e.target.value))}
                    style={{
                      width: "100%",
                      padding: "12px 40px 12px 14px",
                      borderRadius: 10,
                      backgroundColor: "#111827",
                      border: "1px solid rgba(255,255,255,0.1)",
                      color: "#e2e8f0",
                      fontSize: 14,
                      outline: "none",
                      cursor: "pointer",
                      appearance: "none",
                      ...BODY,
                    }}
                  >
                    {GPU_GROUPS.map((group) => (
                      <optgroup key={group.label} label={group.label}>
                        {group.gpus.map((gpu) => {
                          const flatIndex = GPUS.findIndex(
                            (item) => item.name === gpu.name && item.groupLabel === group.label
                          );
                          return (
                            <option key={`${group.label}-${gpu.name}`} value={flatIndex}>
                              {gpu.name}
                            </option>
                          );
                        })}
                      </optgroup>
                    ))}
                  </select>
                  <ChevronDown
                    style={{
                      position: "absolute",
                      right: 12,
                      top: "50%",
                      transform: "translateY(-50%)",
                      width: 16,
                      height: 16,
                      color: "#475569",
                      pointerEvents: "none",
                    }}
                  />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div
                    style={{
                      padding: "14px 16px",
                      borderRadius: 10,
                      backgroundColor: "#0f1622",
                      border: "1px solid rgba(255,255,255,0.05)",
                    }}
                  >
                    <div
                      style={{
                        ...MONO,
                        fontSize: 9,
                        color: "#475569",
                        letterSpacing: "0.1em",
                        marginBottom: 6,
                        textTransform: "uppercase",
                      }}
                    >
                      VRAM
                    </div>
                    <div style={{ ...MONO, fontSize: 26, fontWeight: 700, color: "#8b5cf6", lineHeight: 1 }}>
                      {gpu.vram}
                      <span style={{ fontSize: 13, fontWeight: 400, color: "#475569", marginLeft: 4 }}>
                        GB
                      </span>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "14px 16px",
                      borderRadius: 10,
                      backgroundColor: "#0f1622",
                      border: "1px solid rgba(255,255,255,0.05)",
                    }}
                  >
                    <div
                      style={{
                        ...MONO,
                        fontSize: 9,
                        color: "#475569",
                        letterSpacing: "0.1em",
                        marginBottom: 6,
                        textTransform: "uppercase",
                      }}
                    >
                      Bandwidth
                    </div>
                    <div style={{ ...MONO, fontSize: 26, fontWeight: 700, color: "#10b981", lineHeight: 1 }}>
                      {gpu.bandwidth}
                      <span style={{ fontSize: 13, fontWeight: 400, color: "#475569", marginLeft: 4 }}>
                        GB/s
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                {/* VRAM Slider */}
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 12,
                    }}
                  >
                    <SectionLabel>VRAM</SectionLabel>
                    <span style={{ ...MONO, fontSize: 20, fontWeight: 700, color: "#8b5cf6" }}>
                      {customVRAM}
                      <span style={{ fontSize: 12, fontWeight: 400, color: "#475569", marginLeft: 4 }}>
                        GB
                      </span>
                    </span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={192}
                    step={2}
                    value={customVRAM}
                    onChange={(e) => setCustomVRAM(Number(e.target.value))}
                    style={{ width: "100%", accentColor: "#8b5cf6", cursor: "pointer" }}
                  />
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginTop: 4,
                    }}
                  >
                    <span style={{ ...MONO, fontSize: 10, color: "#334155" }}>4 GB</span>
                    <span style={{ ...MONO, fontSize: 10, color: "#334155" }}>192 GB</span>
                  </div>
                </div>
                {/* Bandwidth Slider */}
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 12,
                    }}
                  >
                    <SectionLabel>Bandwidth</SectionLabel>
                    <span style={{ ...MONO, fontSize: 20, fontWeight: 700, color: "#10b981" }}>
                      {customBW}
                      <span style={{ fontSize: 12, fontWeight: 400, color: "#475569", marginLeft: 4 }}>
                        GB/s
                      </span>
                    </span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={1500}
                    step={10}
                    value={customBW}
                    onChange={(e) => setCustomBW(Number(e.target.value))}
                    style={{ width: "100%", accentColor: "#10b981", cursor: "pointer" }}
                  />
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginTop: 4,
                    }}
                  >
                    <span style={{ ...MONO, fontSize: 10, color: "#334155" }}>50 GB/s</span>
                    <span style={{ ...MONO, fontSize: 10, color: "#334155" }}>1500 GB/s</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ── Model Card ── */}
          <div style={CARD}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  backgroundColor: "rgba(16,185,129,0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Layers style={{ width: 14, height: 14, color: "#10b981" }} />
              </div>
              <span style={{ ...DISPLAY, fontWeight: 600, fontSize: 15, color: "#e2e8f0" }}>
                Model Configuration
              </span>
            </div>

            {/* Model select */}
            <div style={{ marginBottom: 20 }}>
              <SectionLabel>Model Family</SectionLabel>
              <div style={{ position: "relative" }}>
                <select
                  value={modelIdx}
                  onChange={(e) => handleModelChange(Number(e.target.value))}
                  style={{
                    width: "100%",
                    padding: "12px 40px 12px 14px",
                    borderRadius: 10,
                    backgroundColor: "#111827",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "#e2e8f0",
                    fontSize: 14,
                    outline: "none",
                    cursor: "pointer",
                    appearance: "none",
                    ...BODY,
                  }}
                >
                  {MODELS.map((m, i) => (
                    <option key={m.name} value={i}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  style={{
                    position: "absolute",
                    right: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: 16,
                    height: 16,
                    color: "#475569",
                    pointerEvents: "none",
                  }}
                />
              </div>
            </div>

            {/* Size pills */}
            <div style={{ marginBottom: 20 }}>
              <SectionLabel>Parameter Size</SectionLabel>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {model.sizes.map((s, i) => (
                  <button
                    key={s.label}
                    onClick={() => setSizeIdx(i)}
                    style={{
                      padding: "8px 18px",
                      borderRadius: 8,
                      fontSize: 13,
                      fontWeight: 600,
                      ...MONO,
                      backgroundColor:
                        safeSizeIdx === i ? "rgba(16,185,129,0.12)" : "rgba(255,255,255,0.03)",
                      border: `1px solid ${safeSizeIdx === i ? "rgba(16,185,129,0.38)" : "rgba(255,255,255,0.08)"}`,
                      color: safeSizeIdx === i ? "#34d399" : "#64748b",
                      cursor: "pointer",
                      transition: "all 0.15s",
                    }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantization grid */}
            <div>
              <SectionLabel>Quantization</SectionLabel>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {QUANTIZATIONS.map((q, i) => (
                  <button
                    key={q.label}
                    onClick={() => setQuantIdx(i)}
                    style={{
                      padding: "12px 14px",
                      borderRadius: 10,
                      textAlign: "left",
                      backgroundColor:
                        quantIdx === i ? "rgba(139,92,246,0.1)" : "rgba(255,255,255,0.02)",
                      border: `1px solid ${quantIdx === i ? "rgba(139,92,246,0.38)" : "rgba(255,255,255,0.06)"}`,
                      cursor: "pointer",
                      transition: "all 0.15s",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: 4,
                      }}
                    >
                      <span
                        style={{
                          ...MONO,
                          fontSize: 12,
                          fontWeight: 700,
                          color: quantIdx === i ? "#a78bfa" : "#94a3b8",
                        }}
                      >
                        {q.label}
                      </span>
                      {q.recommended && (
                        <span
                          style={{
                            fontSize: 9,
                            padding: "2px 6px",
                            borderRadius: 4,
                            backgroundColor: "rgba(16,185,129,0.12)",
                            color: "#34d399",
                            ...MONO,
                            letterSpacing: "0.04em",
                          }}
                        >
                          REC
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 11, color: "#475569", ...BODY }}>{q.description}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ━━ RIGHT COLUMN ━━ */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* ── Status Card ── */}
          <div
            style={{
              ...CARD,
              backgroundColor: cfg.dim,
              border: `1px solid ${cfg.border}`,
              padding: "28px 28px 24px",
              transition: "background-color 0.4s, border-color 0.4s",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 22 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: `${cfg.hex}18`,
                  border: `1px solid ${cfg.border}`,
                  boxShadow: `0 0 28px ${cfg.hex}25`,
                  transition: "all 0.4s",
                  flexShrink: 0,
                }}
              >
                <cfg.Icon style={{ width: 28, height: 28, color: cfg.hex }} />
              </div>
              <div>
                <div
                  style={{
                    ...DISPLAY,
                    fontSize: 26,
                    fontWeight: 800,
                    color: cfg.text,
                    letterSpacing: "-0.02em",
                    lineHeight: 1.15,
                    transition: "color 0.4s",
                  }}
                >
                  {cfg.label}
                </div>
                <div style={{ fontSize: 13, color: "#64748b", marginTop: 3, ...BODY }}>
                  {cfg.sublabel}
                </div>
              </div>
            </div>

            {/* Quick stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
              {[
                { label: "MODEL SIZE", value: modelSize.toFixed(1), unit: "GB", color: cfg.text },
                {
                  label: "VRAM AVAIL",
                  value: String(vram),
                  unit: "GB",
                  color: "#8b5cf6",
                },
                {
                  label: modelSize <= vram ? "FREE SPACE" : "OVERFLOW",
                  value:
                    modelSize <= vram
                      ? `+${(vram - modelSize).toFixed(1)}`
                      : `-${(modelSize - vram).toFixed(1)}`,
                  unit: "GB",
                  color: modelSize <= vram ? "#34d399" : "#f87171",
                },
              ].map(({ label, value, unit, color }) => (
                <div
                  key={label}
                  style={{
                    padding: "12px 10px",
                    borderRadius: 8,
                    backgroundColor: "rgba(0,0,0,0.25)",
                    border: "1px solid rgba(255,255,255,0.05)",
                  }}
                >
                  <div
                    style={{
                      ...MONO,
                      fontSize: 8,
                      color: "#475569",
                      letterSpacing: "0.1em",
                      marginBottom: 5,
                      textTransform: "uppercase",
                    }}
                  >
                    {label}
                  </div>
                  <div style={{ ...MONO, fontSize: 20, fontWeight: 700, color, lineHeight: 1 }}>
                    {value}
                    <span
                      style={{ fontSize: 11, fontWeight: 400, color: "#475569", marginLeft: 3 }}
                    >
                      {unit}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── VRAM Utilization Bar ── */}
          <div style={CARD}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
              <HardDrive style={{ width: 14, height: 14, color: "#8b5cf6" }} />
              <span style={{ ...DISPLAY, fontSize: 14, fontWeight: 600, color: "#cbd5e1" }}>
                Memory Utilization
              </span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <span style={{ ...MONO, fontSize: 11, color: "#64748b" }}>
                Model: {modelSize.toFixed(1)} GB
              </span>
              <span style={{ ...MONO, fontSize: 11, color: "#64748b" }}>
                Total: {totalMemBar} GB
              </span>
            </div>

            {/* Bar */}
            <div
              style={{
                position: "relative",
                height: 28,
                borderRadius: 8,
                backgroundColor: "#111827",
                border: "1px solid rgba(255,255,255,0.07)",
                overflow: "hidden",
                marginBottom: 10,
              }}
            >
              {/* Model fill */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${modelFillPct}%`,
                  background: barGradient,
                  transition: "width 0.5s cubic-bezier(0.4,0,0.2,1), background 0.4s",
                  borderRadius: 7,
                }}
              />
              {/* VRAM / RAM divider line */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: `${vramDivPct}%`,
                  width: 2,
                  backgroundColor: "rgba(255,255,255,0.18)",
                  zIndex: 2,
                  transition: "left 0.4s",
                }}
              />
            </div>

            {/* Percentage text */}
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <span style={{ ...MONO, fontSize: 11, color: cfg.text }}>
                {((modelSize / vram) * 100).toFixed(0)}% of VRAM
              </span>
              {status !== "fits" && (
                <span style={{ ...MONO, fontSize: 11, color: "#f59e0b" }}>
                  +{(modelSize - vram).toFixed(1)} GB overflow
                </span>
              )}
            </div>

            {/* Legend */}
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              {[
                { color: "#10b981", label: `VRAM (${vram} GB)` },
                { color: "#1e293b", label: `System RAM (${SYSTEM_RAM} GB)` },
                ...(status !== "fits"
                  ? [
                    {
                      color: status === "partial" ? "#f59e0b" : "#ef4444",
                      label: "Overflow",
                    },
                  ]
                  : []),
              ].map(({ color, label }) => (
                <div key={label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 2,
                      backgroundColor: color,
                      border: color === "#1e293b" ? "1px solid rgba(255,255,255,0.15)" : "none",
                    }}
                  />
                  <span style={{ ...MONO, fontSize: 10, color: "#475569" }}>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── TPS Display ── */}
          <div style={CARD}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
              <Zap style={{ width: 14, height: 14, color: "#f59e0b" }} />
              <span style={{ ...DISPLAY, fontSize: 14, fontWeight: 600, color: "#cbd5e1" }}>
                Estimated Speed
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 6 }}>
              <span
                style={{
                  ...MONO,
                  fontSize: 72,
                  fontWeight: 800,
                  lineHeight: 1,
                  color: tpsColor,
                  transition: "color 0.4s",
                  letterSpacing: "-0.04em",
                }}
              >
                {status === "oom" ? "—" : tps < 1 && tps > 0 ? tps.toFixed(2) : tps.toFixed(0)}
              </span>
              <span style={{ ...MONO, fontSize: 18, color: "#334155" }}>TPS</span>
            </div>
            <div style={{ fontSize: 12, color: "#475569", marginBottom: 18, ...BODY }}>
              tokens per second — estimated from memory bandwidth model
            </div>

            {/* Speed quality bands */}
            <div style={{ display: "flex", gap: 6 }}>
              {speedBands.map(({ range, label, lo, hi, bad }) => {
                const active =
                  status !== "oom" && tps >= lo && (hi === Infinity ? true : tps < hi);
                return (
                  <div
                    key={range}
                    style={{
                      flex: 1,
                      padding: "7px 4px",
                      borderRadius: 7,
                      backgroundColor: active
                        ? bad
                          ? "rgba(239,68,68,0.14)"
                          : "rgba(16,185,129,0.1)"
                        : "rgba(255,255,255,0.025)",
                      border: `1px solid ${active ? (bad ? "rgba(239,68,68,0.28)" : "rgba(16,185,129,0.2)") : "rgba(255,255,255,0.05)"}`,
                      textAlign: "center",
                      transition: "all 0.25s",
                    }}
                  >
                    <div
                      style={{
                        ...MONO,
                        fontSize: 10,
                        color: active ? (bad ? "#f87171" : "#34d399") : "#334155",
                        marginBottom: 2,
                      }}
                    >
                      {range}
                    </div>
                    <div
                      style={{
                        fontSize: 10,
                        color: active ? (bad ? "#f87171" : "#34d399") : "#334155",
                        ...BODY,
                      }}
                    >
                      {label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Bottleneck Analysis ── */}
          <div style={CARD}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <Info style={{ width: 14, height: 14, color: "#a78bfa" }} />
              <span style={{ ...DISPLAY, fontSize: 14, fontWeight: 600, color: "#cbd5e1" }}>
                Bottleneck Analysis
              </span>
            </div>
            <p
              style={{
                fontSize: 13,
                lineHeight: 1.75,
                color: "#94a3b8",
                ...BODY,
                transition: "opacity 0.3s",
                marginBottom: 16,
              }}
            >
              {bottleneck}
            </p>

            {/* Formula breakdown */}
            <div
              style={{
                padding: "14px 16px",
                borderRadius: 10,
                backgroundColor: "#0a0e18",
                border: "1px solid rgba(255,255,255,0.05)",
              }}
            >
              <div
                style={{
                  ...MONO,
                  fontSize: 9,
                  color: "#334155",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  marginBottom: 10,
                }}
              >
                Calculation Breakdown
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {[
                  [
                    `${size.params}B × (${quant.bits}/8) bytes × 1.15 overhead`,
                    `${modelSize.toFixed(2)} GB`,
                  ],
                  [
                    `${bandwidth} GB/s ÷ ${modelSize.toFixed(2)} GB`,
                    `${(bandwidth / modelSize).toFixed(1)} base TPS`,
                  ],
                  ...(status === "partial"
                    ? [["× 0.15 offload penalty", `${tps.toFixed(1)} TPS`]]
                    : []),
                  ...(status === "oom"
                    ? [["Insufficient memory", "Cannot run"]]
                    : []),
                ].map(([expr, result], i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <span style={{ ...MONO, fontSize: 11, color: "#475569" }}>{expr}</span>
                    <span style={{ ...MONO, fontSize: 11, color: "#64748b", flexShrink: 0 }}>
                      = {result}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
