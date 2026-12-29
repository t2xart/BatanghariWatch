"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  AlertTriangle,
  CloudRain,
  Droplets,
  Flame,
  LocateFixed,
  MapPin,
  Menu,
  PlusCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Thermometer,
  Waves,
  Wifi,
  WifiOff,
  Wind,
  X,
} from "lucide-react";
import OfflineReportModal from "@/components/OfflineReportModal";
import OpenApiSection from "@/components/OpenApiSection";
import PublicFeedsSection from "@/components/PublicFeedsSection";
import RiverDischargeChart from "@/components/RiverDischargeChart";
import { fetchDashboardBundle, postCitizenReport, type DashboardBundle } from "@/lib/api";
import { listQueuedReports, removeQueuedReport } from "@/lib/offlineQueue";
import type { IspuCategory, RegencyEnvironment, RiskLevel } from "@/lib/types";

const JambiMap = dynamic(() => import("@/components/JambiMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[470px] w-full items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 text-sm font-medium text-slate-500 sm:h-[520px]">
      Memuat peta interaktif Provinsi Jambi...
    </div>
  ),
});

const RISK_BADGE: Record<RiskLevel, string> = {
  awas: "bg-rose-50 text-rose-700 border-rose-200",
  siaga: "bg-orange-50 text-orange-700 border-orange-200",
  waspada: "bg-amber-50 text-amber-800 border-amber-200",
  normal: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const ISPU_BADGE: Record<IspuCategory, string> = {
  Baik: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Sedang: "bg-sky-50 text-sky-800 border-sky-200",
  "Tidak Sehat": "bg-amber-50 text-amber-900 border-amber-200",
  "Sangat Tidak Sehat": "bg-orange-50 text-orange-900 border-orange-200",
  Berbahaya: "bg-rose-50 text-rose-800 border-rose-200",
};

const CATEGORY_LABEL: Record<string, string> = {
  peat_fire: "Karhutla Gambut",
  smoke: "Kabut Asap",
  flood_level: "Banjir / TMA",
  river_turbidity: "Sungai Keruh",
  canal_block: "Sekat Kanal",
};

const QUICK_REGENCIES = [
  { code: "", label: "Seluruh Jambi" },
  { code: "1571", label: "Kota Jambi" },
  { code: "1501", label: "Kerinci" },
  { code: "1506", label: "Tanjabtim" },
  { code: "1505", label: "Muaro Jambi" },
  { code: "1502", label: "Merangin" },
  { code: "1509", label: "Bungo" },
];

function windCompass(deg: number): string {
  const dirs = ["Utara", "Timur Laut", "Timur", "Tenggara", "Selatan", "Barat Daya", "Barat", "Barat Laut"];
  return dirs[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

function formatDayShort(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return d.toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" });
}

function formatTimeWib(iso: string): string {
  try {
    return new Date(iso).toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    });
  } catch {
    return iso;
  }
}

export default function HomePage() {
  const [bundle, setBundle] = useState<DashboardBundle | null>(null);
  const [selectedRegency, setSelectedRegency] = useState<string>("");
  const [corridorFilter, setCorridorFilter] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showStations, setShowStations] = useState(true);
  const [showHotspots, setShowHotspots] = useState(true);
  const [showTurbidity, setShowTurbidity] = useState(true);
  const [showReports, setShowReports] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [pickedCoords, setPickedCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshQueueCount = useCallback(async () => {
    const items = await listQueuedReports();
    setPendingCount(items.length);
  }, []);

  const loadData = useCallback(async (regCode?: string, forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const data = await fetchDashboardBundle(regCode || undefined, forceRefresh);
      setBundle(data);
    } catch {
      setError(
        "Tidak dapat memuat data dari backend maupun API publik internet. Periksa koneksi jaringan Anda."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const syncOfflineQueue = useCallback(async () => {
    const queued = await listQueuedReports();
    if (queued.length === 0) return;
    let synced = 0;
    for (const item of queued) {
      try {
        await postCitizenReport(item);
        await removeQueuedReport(item.id);
        synced += 1;
      } catch {
        break;
      }
    }
    await refreshQueueCount();
    if (synced > 0) {
      setToast(`${synced} laporan offline berhasil disinkronkan secara idempoten ke server.`);
      await loadData(selectedRegency, true);
    }
  }, [loadData, refreshQueueCount, selectedRegency]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsOnline(navigator.onLine);
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("/sw.js").catch(() => undefined);
      }
      const onOnline = () => {
        setIsOnline(true);
        void syncOfflineQueue();
      };
      const onOffline = () => setIsOnline(false);
      window.addEventListener("online", onOnline);
      window.addEventListener("offline", onOffline);
      void refreshQueueCount();
      return () => {
        window.removeEventListener("online", onOnline);
        window.removeEventListener("offline", onOffline);
      };
    }
  }, [refreshQueueCount, syncOfflineQueue]);

  useEffect(() => {
    void loadData(selectedRegency);
  }, [loadData, selectedRegency]);

  const allEnvs: RegencyEnvironment[] = useMemo(
    () => bundle?.liveFeeds.regencies_env ?? [],
    [bundle]
  );

  // Wilayah yang ditampilkan pada kartu Inspektor (default Kota Jambi jika seluruh provinsi dipilih)
  const inspectedEnv = useMemo(() => {
    if (!allEnvs.length) return null;
    if (selectedRegency) {
      return allEnvs.find((r) => r.regency_code === selectedRegency) || allEnvs[0];
    }
    return allEnvs.find((r) => r.regency_code === "1571") || allEnvs[0];
  }, [allEnvs, selectedRegency]);

  const focusCoords: [number, number] | null = useMemo(() => {
    if (!selectedRegency || !bundle) return null;
    const reg = bundle.regencies.find((r) => r.regency_code === selectedRegency);
    return reg ? [reg.center_lon, reg.center_lat] : null;
  }, [bundle, selectedRegency]);

  const filteredEnvs = useMemo(() => {
    return allEnvs.filter((r) => {
      const matchCorridor = corridorFilter === "Semua" || r.corridor === corridorFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        r.regency_name.toLowerCase().includes(q) ||
        r.primary_sub_watershed.toLowerCase().includes(q) ||
        r.corridor.toLowerCase().includes(q);
      return matchCorridor && matchSearch;
    });
  }, [allEnvs, corridorFilter, searchQuery]);

  const peakRiverStation = useMemo(() => {
    const list = bundle?.liveFeeds.river_discharge ?? [];
    if (!list.length) return null;
    return [...list].sort((a, b) => b.current_discharge_m3s - a.current_discharge_m3s)[0];
  }, [bundle]);

  const liveSourceCount = useMemo(
    () => (bundle?.liveFeeds.sources ?? []).filter((s) => s.status === "live").length,
    [bundle]
  );

  const handleDetectLocation = () => {
    if (!navigator.geolocation || !bundle?.regencies.length) {
      setToast("GPS tidak tersedia; silakan pilih kabupaten/kota Anda dari daftar.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        let nearest = bundle.regencies[0];
        let minD = Infinity;
        for (const r of bundle.regencies) {
          const d = Math.hypot(r.center_lat - latitude, r.center_lon - longitude);
          if (d < minD) {
            minD = d;
            nearest = r;
          }
        }
        setSelectedRegency(nearest.regency_code);
        setToast(`Wilayah terdekat terdeteksi: ${nearest.regency_name}.`);
      },
      () => setToast("Izin lokasi ditolak. Anda tetap bisa memilih wilayah Jambi secara manual.")
    );
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F7F9F8] text-slate-900">
      {/* Sticky Civic Navigation Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-6">
          {/* Brand */}
          <a href="#konten-utama" className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white shadow-xs">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
                <path
                  d="M3 14.5C5.2 12.2 7.5 12.2 9.7 14.5C11.9 16.8 14.1 16.8 16.3 14.5C18.5 12.2 20 12.2 21 13.2"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M3 9.5C5.2 7.2 7.5 7.2 9.7 9.5C11.9 11.8 14.1 11.8 16.3 9.5C18.5 7.2 20 7.2 21 8.2"
                  stroke="#99f6e4"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-base font-extrabold tracking-tight text-slate-900">
                  BatanghariWatch
                </span>
                <span className="hidden rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-800 sm:inline-block">
                  Provinsi Jambi
                </span>
              </div>
              <div className="hidden truncate text-[11px] font-medium text-slate-500 sm:block">
                Portal Lingkungan &amp; Kebencanaan Terbuka
              </div>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
            {[
              { href: "#peta-live", label: "Peta Live" },
              { href: "#cuaca-udara", label: "Cuaca & Udara" },
              { href: "#debit-sungai", label: "Debit Sungai" },
              { href: "#bmkg-satelit", label: "BMKG & Satelit" },
              { href: "#api-terbuka", label: "API Terbuka" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <span
              className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold sm:inline-flex ${
                !isOnline
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : bundle?.connectionMode === "backend_live"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-sky-200 bg-sky-50 text-sky-800"
              }`}
              title="Status koneksi data real-time"
            >
              {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
              {!isOnline
                ? "Offline"
                : bundle?.connectionMode === "backend_live"
                ? `Live (${liveSourceCount} API)`
                : `Public API (${liveSourceCount} Live)`}
            </span>

            <button
              type="button"
              onClick={() => void loadData(selectedRegency, true)}
              disabled={refreshing}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
              aria-label="Segarkan data live"
              title="Segarkan data dari API publik"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin text-teal-700" : ""}`} />
            </button>

            {pendingCount > 0 && (
              <button
                type="button"
                onClick={() => void syncOfflineQueue()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 text-xs font-bold text-amber-900 hover:bg-amber-100"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Sinkron ({pendingCount})
              </button>
            )}

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-teal-800 active:scale-[0.98]"
            >
              <PlusCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Lapor Kejadian</span>
              <span className="sm:hidden">Lapor</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden"
              aria-label="Buka menu navigasi"
              aria-expanded={mobileNavOpen}
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Nav */}
        {mobileNavOpen && (
          <nav
            aria-label="Navigasi seluler"
            className="border-t border-slate-100 bg-white px-4 py-3 lg:hidden"
          >
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
              {[
                { href: "#peta-live", label: "Peta Live" },
                { href: "#cuaca-udara", label: "Cuaca & Udara" },
                { href: "#debit-sungai", label: "Debit Sungai" },
                { href: "#bmkg-satelit", label: "BMKG & Satelit" },
                { href: "#api-terbuka", label: "API Terbuka" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-slate-700 hover:bg-teal-50 hover:text-teal-800"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main id="konten-utama" className="mx-auto max-w-7xl space-y-10 px-4 py-6 sm:px-6 sm:py-8">
        {/* Toast Banner */}
        {toast && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs font-medium text-teal-900 shadow-xs"
          >
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="shrink-0 font-bold text-teal-800 underline"
            >
              Tutup
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          >
            <div className="font-bold">Gagal Memuat Data Lingkungan</div>
            <p className="mt-1 text-xs">{error}</p>
          </div>
        )}

        {/* Hero Executive Section + Quick Regency Filter */}
        <section className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0 max-w-2xl">
              <div className="inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-[11px] font-semibold text-teal-800 sm:text-xs">
                <span className="h-2 w-2 shrink-0 rounded-full bg-teal-600" />
                <span>Data Terbuka 11 Kab/Kota •</span>
                <span>{bundle ? formatTimeWib(bundle.liveFeeds.fetched_at) : "Memuat..."} WIB</span>
              </div>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Pantau Cuaca, Kualitas Udara &amp; DAS Batanghari Secara Real-Time
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Satu portal terbuka untuk warga, MPA, dan pemerintah daerah Provinsi Jambi: memadukan
                Open-Meteo, CAMS Air Quality (ISPU), Copernicus GloFAS, BMKG, NASA EONET/FIRMS, dan
                Sentinel-2 secara jujur dan ramah sinyal lemah.
              </p>
            </div>

            {/* Friendly Region Selector */}
            <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center lg:w-auto">
              <button
                type="button"
                onClick={handleDetectLocation}
                className="inline-flex min-h-[42px] w-full shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:w-auto"
              >
                <LocateFixed className="h-4 w-4 shrink-0 text-teal-700" /> Deteksi Lokasi Saya
              </button>

              <select
                aria-label="Pilih Kabupaten atau Kota di Provinsi Jambi"
                value={selectedRegency}
                onChange={(e) => setSelectedRegency(e.target.value)}
                className="min-h-[42px] w-full max-w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 focus:border-teal-600 focus:bg-white sm:w-auto"
              >
                <option value="">Seluruh Provinsi Jambi (11 Kab/Kota)</option>
                {bundle?.regencies.map((r) => (
                  <option key={r.regency_code} value={r.regency_code}>
                    {r.regency_name} ({r.corridor})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Region Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
            <span className="text-xs font-semibold text-slate-500">Pilih Cepat:</span>
            {QUICK_REGENCIES.map((item) => {
              const active = selectedRegency === item.code;
              return (
                <button
                  key={item.code || "all"}
                  type="button"
                  onClick={() => setSelectedRegency(item.code)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? "bg-teal-700 text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* 4 Executive Summary Cards */}
          <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {/* KPI 1: Air Quality / ISPU */}
            <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-sm">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Kualitas Udara (ISPU)</span>
                <Wind className="h-4 w-4 text-teal-700" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono text-2xl font-extrabold text-slate-900">
                  {inspectedEnv?.pm2_5 !== null && inspectedEnv?.pm2_5 !== undefined
                    ? `${inspectedEnv.pm2_5}`
                    : "--"}
                </span>
                <span className="text-xs font-medium text-slate-500">µg/m³ PM2.5</span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                    inspectedEnv
                      ? ISPU_BADGE[inspectedEnv.ispu_category]
                      : "border-slate-200 bg-slate-100 text-slate-600"
                  }`}
                >
                  {inspectedEnv?.ispu_category || "Memuat"}
                </span>
                <span className="truncate text-[11px] text-slate-500">
                  {inspectedEnv?.regency_name || "Kota Jambi"}
                </span>
              </div>
            </div>

            {/* KPI 2: Weather & Rainfall */}
            <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-sm">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Cuaca &amp; Risiko Hujan</span>
                <CloudRain className="h-4 w-4 text-sky-600" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono text-2xl font-extrabold text-slate-900">
                  {inspectedEnv?.temperature_c ?? "--"}°C
                </span>
                <span className="text-xs font-medium text-slate-600">
                  {inspectedEnv?.weather_label || "Memuat..."}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600">
                <span>
                  Hujan 24j: <b className="font-mono">{inspectedEnv?.rain_24h_mm ?? 0} mm</b>
                </span>
                <span className="font-semibold text-sky-700">
                  {bundle?.summary.watersheds_alert_count ?? 0}/11 Waspada+
                </span>
              </div>
            </div>

            {/* KPI 3: River Discharge GloFAS */}
            <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-sm">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Debit Puncak DAS (GloFAS)</span>
                <Waves className="h-4 w-4 text-teal-700" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono text-2xl font-extrabold text-slate-900">
                  {peakRiverStation
                    ? peakRiverStation.current_discharge_m3s.toLocaleString("id-ID")
                    : "--"}
                </span>
                <span className="text-xs font-medium text-slate-500">m³/detik</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600">
                <span className="truncate">{peakRiverStation?.station_name || "DAS Batanghari"}</span>
                <span className="shrink-0 font-semibold capitalize text-teal-700">
                  {peakRiverStation?.trend || "stabil"}
                </span>
              </div>
            </div>

            {/* KPI 4: Peatland Hotspots & Turbidity */}
            <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-sm">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Gambut &amp; Kekeruhan Air</span>
                <Flame className="h-4 w-4 text-orange-600" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono text-2xl font-extrabold text-slate-900">
                  {bundle?.summary.hotspots_in_peatland ?? 0}
                </span>
                <span className="text-xs font-medium text-slate-500">hotspot gambut</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Droplets className="h-3.5 w-3.5 text-rose-600" />
                  <b>{bundle?.summary.turbidity_anomaly_segments ?? 0}</b> anomali NDTI
                </span>
                <span className="font-semibold text-teal-700">
                  {bundle?.summary.citizen_reports_total ?? 0} laporan
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Map + Citizen Regency Inspector */}
        <section id="peta-live" className="scroll-mt-24">
          <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Peta Interaktif Multi-Bahaya Provinsi Jambi
              </h2>
              <p className="text-sm text-slate-600">
                Klik titik stasiun untuk melihat cuaca &amp; ISPU, atau klik lokasi mana saja untuk memilih koordinat laporan.
              </p>
            </div>

            {/* Clean Layer Toggles */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {[
                { label: "Stasiun 11 Kab/Kota", checked: showStations, set: setShowStations, dot: "bg-teal-600" },
                { label: "Hotspot Gambut", checked: showHotspots, set: setShowHotspots, dot: "bg-orange-500" },
                { label: "Kekeruhan NDTI", checked: showTurbidity, set: setShowTurbidity, dot: "bg-rose-600" },
                { label: "Laporan Warga", checked: showReports, set: setShowReports, dot: "bg-sky-600" },
              ].map((layer) => (
                <button
                  key={layer.label}
                  type="button"
                  onClick={() => layer.set(!layer.checked)}
                  aria-pressed={layer.checked}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-semibold transition-all ${
                    layer.checked
                      ? "border-slate-300 bg-white text-slate-900 shadow-xs"
                      : "border-slate-200 bg-slate-100 text-slate-500"
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${layer.checked ? layer.dot : "bg-slate-400"}`} />
                  {layer.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Map Column */}
            <div className="lg:col-span-8">
              {bundle ? (
                <JambiMap
                  hotspots={bundle.hotspots}
                  turbidity={bundle.turbidity}
                  reports={bundle.reports}
                  regenciesEnv={allEnvs}
                  naturalEvents={bundle.liveFeeds.natural_events}
                  showStations={showStations}
                  showHotspots={showHotspots}
                  showTurbidity={showTurbidity}
                  showReports={showReports}
                  selectedRegencyCode={selectedRegency}
                  focusCoords={focusCoords}
                  onSelectRegency={(code) => setSelectedRegency(code)}
                  onMapClickPick={(lat, lon) => {
                    setPickedCoords({ lat, lon });
                    setToast(
                      `Koordinat dipilih: ${lat}, ${lon}. Klik tombol "Lapor Kejadian" untuk melaporkan lokasi ini.`
                    );
                  }}
                />
              ) : (
                <div className="flex h-[470px] items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500 sm:h-[520px]">
                  {loading ? "Mengambil data live Provinsi Jambi..." : "Data peta belum tersedia."}
                </div>
              )}
            </div>

            {/* Right Citizen Inspector Panel */}
            <aside className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4">
              {inspectedEnv ? (
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-teal-700">
                        <MapPin className="h-3.5 w-3.5" /> {inspectedEnv.corridor}
                      </div>
                      <h3 className="mt-1 text-lg font-extrabold text-slate-900">
                        {inspectedEnv.regency_name}
                      </h3>
                      <p className="text-xs text-slate-500">{inspectedEnv.primary_sub_watershed}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        RISK_BADGE[inspectedEnv.flood_risk_level]
                      }`}
                    >
                      {inspectedEnv.flood_risk_level}
                    </span>
                  </div>

                  {/* Current Weather Row */}
                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-center">
                    <div>
                      <div className="text-[11px] text-slate-500">Suhu</div>
                      <div className="mt-0.5 font-mono text-lg font-bold text-slate-900">
                        {inspectedEnv.temperature_c ?? "-"}°C
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500">Kelembapan</div>
                      <div className="mt-0.5 font-mono text-lg font-bold text-slate-900">
                        {inspectedEnv.humidity_pct ?? "-"}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500">Angin</div>
                      <div className="mt-0.5 font-mono text-sm font-bold text-slate-900">
                        {inspectedEnv.wind_speed_kmh} km/j
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {windCompass(inspectedEnv.wind_direction_deg)}
                      </div>
                    </div>
                  </div>

                  {/* Citizen Air Quality & Health Advice Box */}
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800">
                        Kualitas Udara &amp; Asap
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                          ISPU_BADGE[inspectedEnv.ispu_category]
                        }`}
                      >
                        ISPU: {inspectedEnv.ispu_category}
                      </span>
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-xs">
                      <div className="rounded-lg bg-slate-50 p-2">
                        <div className="font-sans text-[10px] text-slate-500">PM2.5</div>
                        <div className="font-bold text-slate-900">{inspectedEnv.pm2_5 ?? "-"}</div>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2">
                        <div className="font-sans text-[10px] text-slate-500">PM10</div>
                        <div className="font-bold text-slate-900">{inspectedEnv.pm10 ?? "-"}</div>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2">
                        <div className="font-sans text-[10px] text-slate-500">US AQI</div>
                        <div className="font-bold text-slate-900">{inspectedEnv.us_aqi ?? "-"}</div>
                      </div>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {inspectedEnv.health_advice}
                    </p>
                  </div>

                  {/* 4-Day Compact Forecast */}
                  {inspectedEnv.forecast_days.length > 0 && (
                    <div>
                      <div className="mb-2 text-xs font-bold text-slate-700">
                        Prakiraan 4 Hari ke Depan
                      </div>
                      <div className="space-y-1.5">
                        {inspectedEnv.forecast_days.slice(0, 4).map((d) => (
                          <div
                            key={d.date}
                            className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-xs"
                          >
                            <span className="font-semibold text-slate-800">
                              {formatDayShort(d.date)}
                            </span>
                            <span className="text-slate-600">{d.weather_label}</span>
                            <span className="font-mono font-semibold text-slate-900">
                              {d.temp_min_c ?? "-"}° / {d.temp_max_c ?? "-"}°
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-12 text-center text-xs text-slate-500">
                  Memuat ringkasan wilayah Jambi...
                </div>
              )}

              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="mt-4 inline-flex w-full min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-teal-700 bg-teal-50 px-4 py-2.5 text-xs font-bold text-teal-800 transition-colors hover:bg-teal-700 hover:text-white"
              >
                <PlusCircle className="h-4 w-4" />
                Laporkan Kondisi di {inspectedEnv?.regency_name || "Wilayah Ini"}
              </button>
            </aside>
          </div>
        </section>

        {/* All 11 Regencies Weather & Air Quality Directory */}
        <section id="cuaca-udara" className="scroll-mt-24">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Pantauan 11 Kabupaten &amp; Kota Provinsi Jambi
              </h2>
              <p className="text-sm text-slate-600">
                Klik wilayah mana saja untuk memfokuskan peta dan melihat prakiraan harian lengkap.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari kab/kota atau sub-DAS..."
                  aria-label="Cari kabupaten, kota, atau sub-DAS"
                  className="min-h-[38px] w-full rounded-xl border border-slate-300 bg-white pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 sm:w-56"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {["Semua", "Pegunungan Barat", "Tengah & DAS", "Pesisir & Gambut Timur"].map(
                  (cor) => (
                    <button
                      key={cor}
                      type="button"
                      onClick={() => setCorridorFilter(cor)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        corridorFilter === cor
                          ? "bg-slate-900 text-white"
                          : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {cor}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredEnvs.map((env) => {
              const isSelected = selectedRegency === env.regency_code;
              return (
                <button
                  key={env.regency_code}
                  type="button"
                  onClick={() => {
                    setSelectedRegency(env.regency_code);
                    document.getElementById("peta-live")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`flex flex-col rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md ${
                    isSelected
                      ? "border-teal-600 bg-teal-50/40 ring-1 ring-teal-600"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex w-full items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-slate-900">{env.regency_name}</div>
                      <div className="mt-0.5 text-[11px] text-slate-500">{env.corridor}</div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
                        RISK_BADGE[env.flood_risk_level]
                      }`}
                    >
                      {env.flood_risk_level}
                    </span>
                  </div>

                  <div className="mt-3 flex w-full items-center justify-between border-y border-slate-100 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <Thermometer className="h-4 w-4 text-teal-700" />
                      <span className="font-mono text-lg font-extrabold text-slate-900">
                        {env.temperature_c ?? "-"}°C
                      </span>
                    </div>
                    <span className="text-xs font-medium text-slate-600">{env.weather_label}</span>
                  </div>

                  <div className="mt-2.5 flex w-full items-center justify-between text-[11px] text-slate-600">
                    <span>
                      PM2.5: <b className="font-mono text-slate-900">{env.pm2_5 ?? "-"}</b>
                    </span>
                    <span
                      className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${
                        ISPU_BADGE[env.ispu_category]
                      }`}
                    >
                      {env.ispu_category}
                    </span>
                  </div>

                  <div className="mt-2 flex w-full items-center justify-between text-[11px] text-slate-500">
                    <span>Hujan 24j: {env.rain_24h_mm} mm</span>
                    <span>72j: {env.rain_72h_mm} mm</span>
                  </div>

                  {env.has_peatland_khg && (
                    <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                      <Flame className="h-3 w-3" /> Zona KHG Gambut Prioritas
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* River Discharge GloFAS Section */}
        {bundle && bundle.liveFeeds.river_discharge.length > 0 && (
          <section id="debit-sungai" className="scroll-mt-24">
            <RiverDischargeChart
              stations={bundle.liveFeeds.river_discharge}
              selectedRegencyCode={selectedRegency}
            />
          </section>
        )}

        {/* Official BMKG + NASA EONET + Sentinel-2 STAC Section */}
        {bundle && (
          <PublicFeedsSection
            bmkg={bundle.liveFeeds.bmkg}
            naturalEvents={bundle.liveFeeds.natural_events}
            sentinelScenes={bundle.liveFeeds.sentinel_scenes}
          />
        )}

        {/* Latest Citizen & MPA Field Reports */}
        {bundle && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Laporan Lapangan MPA &amp; Warga Terbaru
                </h2>
                <p className="text-xs text-slate-600">
                  Setiap laporan melewati penghapusan metadata EXIF dan generalisasi koordinat grid ~1,1 km demi keamanan pelapor.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
              >
                <PlusCircle className="h-4 w-4" /> Tambah Laporan Baru
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              {bundle.reports.features.slice(0, 6).map((feat, idx) => {
                const p = feat.properties;
                const cat = String(p.category || "peat_fire");
                return (
                  <div
                    key={String(p.id || idx)}
                    className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[10px] font-bold text-teal-900">
                          {CATEGORY_LABEL[cat] || cat}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500">
                          Skala {String(p.severity || "-")}/5
                        </span>
                      </div>
                      <div className="mt-2 font-bold text-slate-900">
                        {String(p.regency_name || "Provinsi Jambi")}
                      </div>
                      <p className="mt-1 leading-relaxed text-slate-600">
                        {String(p.description || "")}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2 text-[10px] text-slate-500">
                      <span className="inline-flex items-center gap-1 font-medium text-teal-700">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Grid {String(p.public_grid_id || "~1 km")}
                      </span>
                      <span className="uppercase">{String(p.verification_status || "pending")}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Open API & Satu Data Jambi Section */}
        {bundle && <OpenApiSection sources={bundle.liveFeeds.sources} />}
      </main>

      {/* Transparent Scientific Disclaimer & Civic Footer */}
      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 text-xs text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p className="leading-relaxed">
              <strong>Transparansi &amp; Batas Klaim Ilmiah:</strong>{" "}
              {bundle?.summary.disclaimer ||
                "Data cuaca, kualitas udara (CAMS), debit sungai (GloFAS), titik panas (VIIRS), dan kekeruhan sungai (Sentinel-2 NDTI) merupakan indikator biofisik dan model terbuka untuk mempercepat kewaspadaan serta verifikasi lapangan, bukan alat bukti hukum maupun pengukuran laboratorium kadar merkuri (Hg)."}
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <strong className="text-slate-800">BatanghariWatch</strong> — Civic-Tech Open-Source
              Provinsi Jambi • Kode: Apache 2.0 • Dataset: CC BY 4.0
            </div>
            <div>
              Atribusi Data Publik: Open-Meteo • Copernicus CAMS &amp; GloFAS • BMKG • NASA EONET &amp;
              FIRMS • ESA Sentinel-2 (Planetary Computer) • Esri &amp; OpenStreetMap
            </div>
          </div>
        </div>
      </footer>

      <OfflineReportModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        regencies={bundle?.regencies || []}
        pickedCoords={pickedCoords}
        defaultRegencyCode={selectedRegency}
        onSubmitted={(queuedOffline) => {
          void refreshQueueCount();
          if (queuedOffline) {
            setToast(
              "Laporan disimpan ke antrean offline (IndexedDB) dan akan otomatis terkirim saat backend/sinyal kembali tersedia."
            );
          } else {
            setToast(
              "Laporan lapangan berhasil terkirim (EXIF dihapus & koordinat publik digeneralisasi ke grid ~1,1 km)."
            );
            void loadData(selectedRegency, true);
          }
        }}
      />
    </div>
  );
}
