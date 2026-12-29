"use client";

import { useState } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Waves } from "lucide-react";
import type { RiverDischargeStation } from "@/lib/types";

interface RiverDischargeChartProps {
  stations: RiverDischargeStation[];
  selectedRegencyCode?: string;
}

const STATUS_STYLE: Record<string, string> = {
  awas: "bg-rose-50 text-rose-700 border-rose-200",
  siaga: "bg-orange-50 text-orange-700 border-orange-200",
  waspada: "bg-amber-50 text-amber-800 border-amber-200",
  normal: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

function shortDateLabel(dateStr: string): string {
  if (!dateStr.includes("-")) return dateStr;
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const m = Number(parts[1]) - 1;
  return `${Number(parts[2])} ${months[m] || parts[1]}`;
}

export default function RiverDischargeChart({
  stations,
  selectedRegencyCode,
}: RiverDischargeChartProps) {
  const defaultIdx = Math.max(
    0,
    stations.findIndex((s) => s.regency_code === selectedRegencyCode)
  );
  const [activeStationId, setActiveStationId] = useState<string>(
    stations[defaultIdx]?.station_id || stations[0]?.station_id || ""
  );
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (!stations.length) return null;

  const active =
    stations.find((s) => s.station_id === activeStationId) ||
    stations.find((s) => s.regency_code === selectedRegencyCode) ||
    stations[0];

  const values = active.discharge_series;
  const means = active.mean_series;
  const maxVal = Math.max(...values, ...means, 1) * 1.15;
  const minVal = 0;

  const width = 680;
  const height = 220;
  const padL = 52;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const xAt = (i: number) =>
    values.length <= 1 ? padL : padL + (i / (values.length - 1)) * chartW;
  const yAt = (v: number) =>
    padT + chartH - ((v - minVal) / (maxVal - minVal || 1)) * chartH;

  const linePath = values
    .map((v, i) => `${i === 0 ? "M" : "L"} ${xAt(i).toFixed(1)} ${yAt(v).toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L ${xAt(values.length - 1).toFixed(1)} ${(padT + chartH).toFixed(1)} L ${padL} ${(padT + chartH).toFixed(1)} Z`;

  const meanPath = means
    .map((v, i) => `${i === 0 ? "M" : "L"} ${xAt(i).toFixed(1)} ${yAt(v).toFixed(1)}`)
    .join(" ");

  const todayIdx = Math.min(2, values.length - 1);
  const focusIdx = hoverIdx !== null ? hoverIdx : todayIdx;

  return (
    <div className="max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700">
            <Waves className="h-3.5 w-3.5" /> Copernicus GloFAS v4 • Open-Meteo Flood API
          </div>
          <h3 className="mt-2 text-lg font-bold text-slate-900">
            Prakiraan Debit Aliran Sungai DAS Batanghari (9 Hari)
          </h3>
          <p className="mt-0.5 text-sm text-slate-600">
            Perbandingan debit harian (m³/detik) terhadap rata-rata klimatologis dari hulu Kerinci hingga muara Tanjabtim.
          </p>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1 self-start rounded-full border px-3 py-1 text-xs font-semibold uppercase ${
            STATUS_STYLE[active.status] || STATUS_STYLE.normal
          }`}
        >
          {active.trend === "meningkat" && <ArrowUpRight className="h-3.5 w-3.5" />}
          {active.trend === "menurun" && <ArrowDownRight className="h-3.5 w-3.5" />}
          {active.trend === "stabil" && <ArrowRight className="h-3.5 w-3.5" />}
          {active.status} • {active.trend}
        </span>
      </div>

      {/* Station Pills */}
      <div className="mt-4 flex flex-wrap gap-2">
        {stations.map((st) => {
          const isSelected = st.station_id === active.station_id;
          return (
            <button
              key={st.station_id}
              type="button"
              onClick={() => {
                setActiveStationId(st.station_id);
                setHoverIdx(null);
              }}
              className={`rounded-xl border px-3 py-2 text-left text-xs transition-all ${
                isSelected
                  ? "border-teal-600 bg-teal-50 text-teal-900 shadow-xs"
                  : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-white"
              }`}
            >
              <div className="font-semibold">{st.station_name}</div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                {st.current_discharge_m3s.toLocaleString("id-ID")} m³/s
              </div>
            </button>
          );
        })}
      </div>

      {/* Key Metrics for Selected Station */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
          <div className="text-xs font-medium text-slate-500">
            Debit {focusIdx === todayIdx ? "Hari Ini" : shortDateLabel(active.dates[focusIdx] || "")}
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-900">
            {(values[focusIdx] ?? active.current_discharge_m3s).toLocaleString("id-ID")}{" "}
            <span className="text-xs font-sans font-medium text-slate-500">m³/s</span>
          </div>
        </div>
        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
          <div className="text-xs font-medium text-slate-500">Rata-Rata Normal</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-700">
            {(means[focusIdx] ?? active.mean_discharge_m3s).toLocaleString("id-ID")}{" "}
            <span className="text-xs font-sans font-medium text-slate-500">m³/s</span>
          </div>
        </div>
        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
          <div className="text-xs font-medium text-slate-500">Puncak Prakiraan 7 Hari</div>
          <div className="mt-1 font-mono text-2xl font-bold text-teal-700">
            {active.peak_forecast_m3s.toLocaleString("id-ID")}{" "}
            <span className="text-xs font-sans font-medium text-slate-500">
              m³/s ({active.ratio_to_mean}x normal)
            </span>
          </div>
        </div>
      </div>

      {/* Responsive SVG Area Chart */}
      <div className="mt-4 overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-56 w-full min-w-[460px]"
          role="img"
          aria-label={`Grafik debit sungai ${active.station_name}`}
        >
          <defs>
            <linearGradient id="dischargeFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f766e" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#0f766e" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
            const val = maxVal * frac;
            const y = yAt(val);
            return (
              <g key={frac}>
                <line
                  x1={padL}
                  x2={width - padR}
                  y1={y}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 font-mono text-[10px]"
                >
                  {Math.round(val)}
                </text>
              </g>
            );
          })}

          {/* Today marker line */}
          <line
            x1={xAt(todayIdx)}
            x2={xAt(todayIdx)}
            y1={padT}
            y2={padT + chartH}
            stroke="#94a3b8"
            strokeDasharray="4 4"
          />
          <text
            x={xAt(todayIdx)}
            y={padT - 4}
            textAnchor="middle"
            className="fill-slate-500 text-[10px] font-semibold"
          >
            Hari Ini
          </text>

          {/* Area + Line + Mean Baseline */}
          <path d={areaPath} fill="url(#dischargeFill)" />
          <path
            d={meanPath}
            fill="none"
            stroke="#94a3b8"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          <path d={linePath} fill="none" stroke="#0f766e" strokeWidth="2.8" strokeLinecap="round" />

          {/* Interactive Data Points */}
          {values.map((v, i) => {
            const cx = xAt(i);
            const cy = yAt(v);
            const isFocus = i === focusIdx;
            return (
              <g
                key={`${active.station_id}-${i}`}
                className="cursor-pointer"
                onMouseEnter={() => setHoverIdx(i)}
                onClick={() => setHoverIdx(i)}
              >
                <circle cx={cx} cy={cy} r={14} fill="transparent" />
                <circle
                  cx={cx}
                  cy={cy}
                  r={isFocus ? 6 : 3.8}
                  fill={isFocus ? "#0f766e" : "#ffffff"}
                  stroke="#0f766e"
                  strokeWidth="2.2"
                />
                <text
                  x={cx}
                  y={height - 10}
                  textAnchor="middle"
                  className={`text-[10px] ${
                    isFocus ? "fill-teal-800 font-bold" : "fill-slate-500"
                  }`}
                >
                  {shortDateLabel(active.dates[i] || "")}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded bg-teal-700" /> Debit Prakiraan (m³/s)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 border-t-2 border-dashed border-slate-400" /> Rata-rata Normal
          </span>
        </div>
        <span>Sumber: {active.source} (grid hidrologis ~5 km)</span>
      </div>
    </div>
  );
}
