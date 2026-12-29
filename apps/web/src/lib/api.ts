import {
  DEMO_HOTSPOTS_FC,
  DEMO_REPORTS_FC,
  DEMO_TURBIDITY_FC,
  JAMBI_REGENCIES,
  fetchDirectPublicApis,
} from "./publicFallback";
import type {
  CitizenReportDraft,
  FloodRiskStation,
  GeoJsonCollection,
  JambiSummary,
  LivePublicFeedBundle,
  Regency,
} from "./types";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

const SNAPSHOT_KEY = "batanghari_watch_last_snapshot_v2";

export interface DashboardBundle {
  summary: JambiSummary;
  regencies: Regency[];
  hotspots: GeoJsonCollection;
  turbidity: GeoJsonCollection;
  floodRisk: FloodRiskStation[];
  reports: GeoJsonCollection;
  liveFeeds: LivePublicFeedBundle;
  connectionMode: "backend_live" | "direct_public_api" | "offline_cache";
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 4500): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, { signal: controller.signal });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    return (await resp.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchDashboardBundle(
  regencyCode?: string,
  forceRefresh = false
): Promise<DashboardBundle> {
  const q = regencyCode ? `?regency_code=${encodeURIComponent(regencyCode)}` : "";
  const refreshQ = forceRefresh ? "?refresh=true" : "";

  try {
    // Cek cepat backend FastAPI; jika tersedia, muat seluruh bundle termasuk BMKG & laporan SQLite
    const [summary, regencies, hotspots, turbidity, floodRisk, reports, liveFeeds] =
      await Promise.all([
        fetchJsonWithTimeout<JambiSummary>(`${API_BASE}/api/v1/summary/jambi`, 3500),
        fetchJsonWithTimeout<Regency[]>(`${API_BASE}/api/v1/regencies`, 3500),
        fetchJsonWithTimeout<GeoJsonCollection>(`${API_BASE}/api/v1/hotspots.geojson${q}`, 3500),
        fetchJsonWithTimeout<GeoJsonCollection>(
          `${API_BASE}/api/v1/watershed/turbidity.geojson${q}`,
          3500
        ),
        fetchJsonWithTimeout<FloodRiskStation[]>(
          `${API_BASE}/api/v1/watershed/flood-risk${q}`,
          3500
        ),
        fetchJsonWithTimeout<GeoJsonCollection>(`${API_BASE}/api/v1/reports.geojson${q}`, 3500),
        fetchJsonWithTimeout<LivePublicFeedBundle>(
          `${API_BASE}/api/v1/live/public-feeds${refreshQ}`,
          12000
        ),
      ]);

    const bundle: DashboardBundle = {
      summary,
      regencies,
      hotspots,
      turbidity,
      floodRisk,
      reports,
      liveFeeds,
      connectionMode: "backend_live",
    };

    if (!regencyCode && typeof window !== "undefined") {
      try {
        localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(bundle));
      } catch {
        // Abaikan jika kuota localStorage penuh
      }
    }
    return bundle;
  } catch {
    // Fallback cerdas: langsung tarik API publik internet (Open-Meteo Weather, Air Quality, GloFAS, NASA EONET, Sentinel-2 STAC)
    try {
      const liveFeeds = await fetchDirectPublicApis();
      const filteredEnv = regencyCode
        ? liveFeeds.regencies_env.filter((r) => r.regency_code === regencyCode)
        : liveFeeds.regencies_env;

      const filterFc = (fc: GeoJsonCollection): GeoJsonCollection =>
        regencyCode
          ? {
              ...fc,
              features: fc.features.filter((f) => f.properties.regency_code === regencyCode),
            }
          : fc;

      const floodRisk: FloodRiskStation[] = filteredEnv.map((env) => ({
        regency_code: env.regency_code,
        regency_name: env.regency_name,
        sub_watershed: env.primary_sub_watershed,
        rain_24h_mm: env.rain_24h_mm,
        rain_72h_mm: env.rain_72h_mm,
        risk_level: env.flood_risk_level,
        latest_staff_gauge_cm: null,
        wind_speed_kmh: env.wind_speed_kmh,
        wind_direction_deg: env.wind_direction_deg,
        data_source: "Open-Meteo Live (Direct)",
        observed_at: env.observed_at,
      }));

      const hotspots = filterFc(DEMO_HOTSPOTS_FC);
      const turbidity = filterFc(DEMO_TURBIDITY_FC);
      const reports = filterFc(DEMO_REPORTS_FC);

      const summary: JambiSummary = {
        province: "Provinsi Jambi",
        generated_at: liveFeeds.fetched_at,
        data_mode: "Direct Public Internet APIs (Open-Meteo, CAMS, GloFAS, NASA EONET, Sentinel-2 STAC)",
        total_regencies: JAMBI_REGENCIES.length,
        hotspots_24h: DEMO_HOTSPOTS_FC.features.length,
        hotspots_in_peatland: DEMO_HOTSPOTS_FC.features.filter((f) => f.properties.in_peatland).length,
        high_confidence_hotspots: DEMO_HOTSPOTS_FC.features.filter(
          (f) => f.properties.confidence === "high"
        ).length,
        turbidity_anomaly_segments: DEMO_TURBIDITY_FC.features.filter(
          (f) => f.properties.status === "anomaly_high"
        ).length,
        turbidity_cloud_obscured_segments: DEMO_TURBIDITY_FC.features.filter(
          (f) => f.properties.status === "cloud_obscured"
        ).length,
        watersheds_alert_count: liveFeeds.regencies_env.filter((r) =>
          ["waspada", "siaga", "awas"].includes(r.flood_risk_level)
        ).length,
        citizen_reports_total: DEMO_REPORTS_FC.features.length,
        disclaimer:
          "Data cuaca, kualitas udara (CAMS), debit sungai (GloFAS), titik panas (VIIRS), dan kekeruhan (Sentinel-2 NDTI) adalah indikator biofisik terbuka untuk mempercepat kewaspadaan dan verifikasi lapangan, bukan alat bukti hukum maupun pengukuran laboratorium kadar merkuri (Hg).",
      };

      const bundle: DashboardBundle = {
        summary,
        regencies: JAMBI_REGENCIES,
        hotspots,
        turbidity,
        floodRisk,
        reports,
        liveFeeds,
        connectionMode: "direct_public_api",
      };

      if (!regencyCode && typeof window !== "undefined") {
        try {
          localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(bundle));
        } catch {
          // Abaikan
        }
      }
      return bundle;
    } catch (directErr) {
      if (typeof window !== "undefined") {
        const cached = localStorage.getItem(SNAPSHOT_KEY);
        if (cached) {
          const parsed = JSON.parse(cached) as DashboardBundle;
          return { ...parsed, connectionMode: "offline_cache" };
        }
      }
      throw directErr;
    }
  }
}

export async function postCitizenReport(draft: CitizenReportDraft): Promise<boolean> {
  const resp = await fetch(`${API_BASE}/api/v1/reports`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": draft.id,
    },
    body: JSON.stringify(draft),
  });
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`HTTP ${resp.status}: ${text}`);
  }
  return true;
}
