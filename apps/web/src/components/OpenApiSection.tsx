"use client";

import { useState } from "react";
import { Check, Copy, Database, ExternalLink, Terminal } from "lucide-react";
import { API_BASE } from "@/lib/api";
import type { PublicSourceStatus } from "@/lib/types";

interface OpenApiSectionProps {
  sources: PublicSourceStatus[];
}

const ENDPOINTS = [
  {
    method: "GET",
    path: "/api/v1/live/public-feeds",
    desc: "Agregasi 6 API publik internet live (cuaca, ISPU, GloFAS, BMKG, EONET, Sentinel-2)",
  },
  {
    method: "GET",
    path: "/api/v1/hotspots.geojson?peat_only=true",
    desc: "GeoJSON titik panas VIIRS 375m khusus zona KHG gambut Jambi",
  },
  {
    method: "GET",
    path: "/api/v1/watershed/turbidity.geojson",
    desc: "GeoJSON indeks kekeruhan sungai Sentinel-2 NDTI (dengan status awan jujur)",
  },
  {
    method: "GET",
    path: "/api/v1/reports?page=1&pageSize=20",
    desc: "Laporan lapangan MPA & warga terpaginasi (grid privasi ~1,1 km, EXIF bersih)",
  },
  {
    method: "GET",
    path: "/api/v1/metadata/satudata",
    desc: "Katalog DCAT / JSON-LD siap panen Portal Satu Data Jambi",
  },
];

export default function OpenApiSection({ sources }: OpenApiSectionProps) {
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const handleCopy = (path: string) => {
    const cmd = `curl -s "${API_BASE}${path}" | jq .`;
    void navigator.clipboard?.writeText(cmd);
    setCopiedPath(path);
    setTimeout(() => setCopiedPath(null), 1800);
  };

  return (
    <section id="api-terbuka" className="scroll-mt-24">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">
              <Database className="h-3.5 w-3.5" /> Open Data • Apache 2.0 &amp; CC BY 4.0
            </div>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
              Sumber API Publik Internet &amp; Integrasi Satu Data Jambi
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              Seluruh data terbuka dapat diakses oleh Diskominfo, BPBD, DLH, PDAM, akademisi Universitas Jambi, maupun pengembang aplikasi tanpa *vendor lock-in*.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={`${API_BASE}/docs`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Buka Swagger OpenAPI <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href={`${API_BASE}/api/v1/metadata/satudata`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Katalog JSON-LD
            </a>
          </div>
        </div>

        {/* 6 Public API Status Grid */}
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {sources.map((src) => (
            <div
              key={src.id}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-slate-900">{src.name}</div>
                  <div className="text-[11px] text-slate-500">{src.provider}</div>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                    src.status === "live"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      src.status === "live" ? "bg-emerald-600" : "bg-amber-600"
                    }`}
                  />
                  {src.status}
                </span>
              </div>
              <p className="mt-2 leading-relaxed text-slate-600">{src.note}</p>
              <div className="mt-2 flex items-center justify-between border-t border-slate-200/70 pt-2 text-[10px] text-slate-500">
                <span>Tanpa API Key</span>
                <span className="font-medium text-slate-700">{src.license}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Copyable Endpoint List */}
        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-slate-950 p-4 text-slate-100">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-teal-300">
            <Terminal className="h-4 w-4 shrink-0" /> Endpoint REST / GeoJSON Siap Pakai (Klik untuk salin cURL)
          </div>
          <div className="divide-y divide-slate-800">
            {ENDPOINTS.map((ep) => (
              <div
                key={ep.path}
                className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 rounded bg-teal-900/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-teal-300">
                      {ep.method}
                    </span>
                    <code className="break-all font-mono text-xs text-slate-100 sm:truncate">{ep.path}</code>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">{ep.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(ep.path)}
                  className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-slate-800 sm:self-center"
                >
                  {copiedPath === ep.path ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" /> Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Salin cURL
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
