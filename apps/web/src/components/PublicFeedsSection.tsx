"use client";

import { Activity, Cloud, ExternalLink, Globe2, Radio, Satellite } from "lucide-react";
import type { BmkgFeed, NaturalEvent, SentinelScene } from "@/lib/types";

interface PublicFeedsSectionProps {
  bmkg: BmkgFeed;
  naturalEvents: NaturalEvent[];
  sentinelScenes: SentinelScene[];
}

export default function PublicFeedsSection({
  bmkg,
  naturalEvents,
  sentinelScenes,
}: PublicFeedsSectionProps) {
  return (
    <section id="bmkg-satelit" className="scroll-mt-24">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Feed Resmi BMKG, NASA EONET &amp; Lintasan Sentinel-2
          </h2>
          <p className="text-sm text-slate-600">
            Terhubung langsung ke API publik pemerintah dan badan antariksa tanpa biaya lisensi atau API key berbayar.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Card 1: BMKG Resmi */}
        <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Radio className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">BMKG Open Data</h3>
                <p className="text-[11px] text-slate-500">{bmkg.location_label}</p>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                bmkg.status === "live"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {bmkg.status === "live" ? "Live BMKG" : "Proxy Backend"}
            </span>
          </div>

          {bmkg.forecasts.length > 0 ? (
            <div className="mt-4 space-y-2">
              <div className="text-xs font-semibold text-slate-700">Prakiraan 3-Jaman Kota Jambi</div>
              <div className="grid grid-cols-2 gap-2">
                {bmkg.forecasts.slice(0, 4).map((f, idx) => (
                  <div
                    key={`${f.local_datetime}-${idx}`}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-xs"
                  >
                    <div className="font-mono text-[11px] text-slate-500">
                      {f.local_datetime.slice(11, 16) || f.local_datetime} WIB
                    </div>
                    <div className="mt-0.5 font-semibold text-slate-900">{f.weather_desc}</div>
                    <div className="mt-1 text-[11px] text-slate-600">
                      <b>{f.temperature_c ?? "-"}°C</b> • RH {f.humidity_pct ?? "-"}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs text-slate-600">
              Jalankan backend FastAPI lokal (`uvicorn app.main:app`) agar prakiraan kecamatan BMKG (`adm4 15.71.01.1001`) dan feed gempa TEWS tampil penuh tanpa batasan CORS browser.
            </div>
          )}

          {bmkg.latest_earthquakes.length > 0 && (
            <div className="mt-4 border-t border-slate-100 pt-3">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Activity className="h-3.5 w-3.5 text-amber-600" /> Gempa Dirasakan Terbaru (TEWS)
              </div>
              <div className="space-y-2">
                {bmkg.latest_earthquakes.slice(0, 2).map((q, i) => (
                  <div
                    key={`${q.tanggal}-${q.jam}-${i}`}
                    className="rounded-xl border border-slate-100 bg-slate-50/80 p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-rose-700">M {q.magnitude}</span>
                      <span className="text-[11px] text-slate-500">
                        {q.tanggal} • {q.jam}
                      </span>
                    </div>
                    <div className="mt-0.5 font-medium text-slate-800">{q.wilayah}</div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Kedalaman {q.kedalaman}</span>
                      {q.distance_to_jambi_km !== null && (
                        <span>~{q.distance_to_jambi_km.toLocaleString("id-ID")} km dr Jambi</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </article>

        {/* Card 2: NASA EONET v3 */}
        <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <Globe2 className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">NASA EONET v3</h3>
                <p className="text-[11px] text-slate-500">Kejadian Alam Aktif Sumatra–RI</p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
              {naturalEvents.length} Event
            </span>
          </div>

          <div className="mt-4 flex-1 space-y-2.5">
            {naturalEvents.length > 0 ? (
              naturalEvents.slice(0, 4).map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs transition-colors hover:border-slate-200 hover:bg-slate-50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-slate-900">{ev.title}</span>
                    <span className="shrink-0 rounded-md bg-amber-100/80 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                      {ev.category}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      {ev.distance_to_jambi_km !== null
                        ? `Jarak ~${ev.distance_to_jambi_km.toLocaleString("id-ID")} km dr Jambi`
                        : "Wilayah Indonesia"}
                    </span>
                    {ev.source_url && (
                      <a
                        href={ev.source_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
                      >
                        Sumber <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs text-slate-600">
                Tidak ada kejadian alam aktif yang tercatat pada jendela bbox saat ini.
              </div>
            )}
          </div>
        </article>

        {/* Card 3: Copernicus Sentinel-2 STAC */}
        <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                <Satellite className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Sentinel-2 L2A STAC</h3>
                <p className="text-[11px] text-slate-500">Audit Tutupan Awan DAS Jambi</p>
              </div>
            </div>
            <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-sky-700">
              Planetary Computer
            </span>
          </div>

          <div className="mt-4 flex-1 space-y-2.5">
            {sentinelScenes.slice(0, 3).map((sc) => (
              <div
                key={sc.scene_id}
                className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-[11px] font-semibold text-slate-800">
                    {sc.scene_id.slice(0, 26)}…
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      sc.usable_for_ndti
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {sc.usable_for_ndti ? "Layak NDTI" : "Awan ≥60%"}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{sc.acquired_at.slice(0, 10)}</span>
                  <span className="inline-flex items-center gap-1 font-mono font-semibold text-slate-700">
                    <Cloud className="h-3 w-3" /> {sc.cloud_cover_pct.toFixed(1)}% awan
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full ${
                      sc.usable_for_ndti ? "bg-emerald-600" : "bg-slate-500"
                    }`}
                    style={{ width: `${Math.min(100, Math.max(4, sc.cloud_cover_pct))}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-600">{sc.note}</p>
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
