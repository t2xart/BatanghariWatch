import type {
  GeoJsonCollection,
  IspuCategory,
  LivePublicFeedBundle,
  NaturalEvent,
  PublicSourceStatus,
  Regency,
  RegencyEnvironment,
  RiskLevel,
  RiverDischargeStation,
  SentinelScene,
} from "./types";

export const JAMBI_REGENCIES: Regency[] = [
  { regency_code: "1501", regency_name: "Kabupaten Kerinci", corridor: "Pegunungan Barat", primary_sub_watershed: "Hulu Batang Merangin / Danau Kerinci", has_peatland_khg: false, center_lat: -1.985, center_lon: 101.43 },
  { regency_code: "1502", regency_name: "Kabupaten Merangin", corridor: "Tengah & DAS", primary_sub_watershed: "Sub-DAS Batang Merangin", has_peatland_khg: false, center_lat: -2.067, center_lon: 102.272 },
  { regency_code: "1503", regency_name: "Kabupaten Sarolangun", corridor: "Tengah & DAS", primary_sub_watershed: "Sub-DAS Batang Tembesi", has_peatland_khg: false, center_lat: -2.304, center_lon: 102.712 },
  { regency_code: "1504", regency_name: "Kabupaten Batanghari", corridor: "Tengah & DAS", primary_sub_watershed: "DAS Batanghari Tengah", has_peatland_khg: true, center_lat: -1.716, center_lon: 103.272 },
  { regency_code: "1505", regency_name: "Kabupaten Muaro Jambi", corridor: "Tengah & DAS", primary_sub_watershed: "DAS Batanghari Hilir & KHG Sungai Gelam", has_peatland_khg: true, center_lat: -1.553, center_lon: 103.822 },
  { regency_code: "1506", regency_name: "Kabupaten Tanjung Jabung Timur", corridor: "Pesisir & Gambut Timur", primary_sub_watershed: "KHG Gambut Berbak-Sadu & Hilir Batanghari", has_peatland_khg: true, center_lat: -1.132, center_lon: 103.86 },
  { regency_code: "1507", regency_name: "Kabupaten Tanjung Jabung Barat", corridor: "Pesisir & Gambut Timur", primary_sub_watershed: "Sub-DAS Pengabuan & KHG Gambut Barat", has_peatland_khg: true, center_lat: -1.095, center_lon: 103.435 },
  { regency_code: "1508", regency_name: "Kabupaten Tebo", corridor: "Tengah & DAS", primary_sub_watershed: "Sub-DAS Batang Tebo", has_peatland_khg: false, center_lat: -1.466, center_lon: 102.441 },
  { regency_code: "1509", regency_name: "Kabupaten Bungo", corridor: "Tengah & DAS", primary_sub_watershed: "Sub-DAS Batang Bungo", has_peatland_khg: false, center_lat: -1.495, center_lon: 102.117 },
  { regency_code: "1571", regency_name: "Kota Jambi", corridor: "Tengah & DAS", primary_sub_watershed: "DAS Batanghari Hilir Perkotaan", has_peatland_khg: false, center_lat: -1.6101, center_lon: 103.6131 },
  { regency_code: "1572", regency_name: "Kota Sungai Penuh", corridor: "Pegunungan Barat", primary_sub_watershed: "Hulu Danau Kerinci / Batang Merao", has_peatland_khg: false, center_lat: -2.063, center_lon: 101.396 },
];

const GLOFAS_META = [
  { station_id: "DAS-KRC-01", station_name: "Hulu Kerinci / Danau Kerinci", regency_code: "1501", regency_name: "Kabupaten Kerinci", sub_watershed: "Hulu Batang Merangin", latitude: -1.985, longitude: 101.43 },
  { station_id: "DAS-MRG-02", station_name: "Batang Merangin (Bangko)", regency_code: "1502", regency_name: "Kabupaten Merangin", sub_watershed: "Sub-DAS Batang Merangin", latitude: -2.067, longitude: 102.272 },
  { station_id: "DAS-BNG-03", station_name: "Batang Bungo (Muara Bungo)", regency_code: "1509", regency_name: "Kabupaten Bungo", sub_watershed: "Sub-DAS Batang Bungo", latitude: -1.495, longitude: 102.117 },
  { station_id: "DAS-BTH-04", station_name: "Batanghari Tengah (Muara Bulian)", regency_code: "1504", regency_name: "Kabupaten Batanghari", sub_watershed: "DAS Batanghari Tengah", latitude: -1.716, longitude: 103.272 },
  { station_id: "DAS-KJB-05", station_name: "Batanghari Hilir (Kota Jambi)", regency_code: "1571", regency_name: "Kota Jambi", sub_watershed: "DAS Batanghari Hilir", latitude: -1.59, longitude: 103.615 },
  { station_id: "DAS-TJT-06", station_name: "Muara Batanghari (Tanjabtim)", regency_code: "1506", regency_name: "Kabupaten Tanjung Jabung Timur", sub_watershed: "Hilir & Gambut Berbak-Sadu", latitude: -1.132, longitude: 103.86 },
];

const WMO_MAP: Record<number, string> = {
  0: "Cerah",
  1: "Cerah Berawan",
  2: "Berawan Sebagian",
  3: "Berawan Tebal",
  45: "Berkabut",
  48: "Kabut Tebal",
  51: "Gerimis Ringan",
  53: "Gerimis Sedang",
  55: "Gerimis Lebat",
  61: "Hujan Ringan",
  63: "Hujan Sedang",
  65: "Hujan Lebat",
  80: "Hujan Lokal Ringan",
  81: "Hujan Lokal Sedang",
  82: "Hujan Lokal Deras",
  95: "Badai Petir",
  96: "Badai Petir & Hujan Es",
  99: "Badai Petir Ekstrem",
};

function wmoLabel(code: unknown): string {
  const n = typeof code === "number" ? code : 2;
  return WMO_MAP[n] || "Berawan";
}

function classifyIspu(pm25: number | null): { category: IspuCategory; advice: string } {
  if (pm25 === null || pm25 <= 15.5) {
    return { category: "Baik", advice: "Udara bersih dan aman untuk seluruh aktivitas luar ruangan." };
  }
  if (pm25 <= 55.4) {
    return { category: "Sedang", advice: "Aman bagi sebagian besar warga; kelompok sensitif tetap waspada." };
  }
  if (pm25 <= 150.4) {
    return { category: "Tidak Sehat", advice: "Indikasi asap/partikulat meningkat. Gunakan masker medis/KN95 di luar ruangan." };
  }
  if (pm25 <= 250.4) {
    return { category: "Sangat Tidak Sehat", advice: "Kurangi aktivitas luar ruangan; lindungi anak-anak dan lansia." };
  }
  return { category: "Berbahaya", advice: "Kualitas udara berbahaya! Tetap di dalam ruangan dan ikuti arahan BPBD Jambi." };
}

function classifyRainRisk(rain24: number, rain72: number): RiskLevel {
  if (rain24 >= 100 || rain72 >= 210) return "awas";
  if (rain24 >= 60 || rain72 >= 140) return "siaga";
  if (rain24 >= 30 || rain72 >= 80) return "waspada";
  return "normal";
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const r = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * r * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

export const DEMO_HOTSPOTS_FC: GeoJsonCollection = {
  type: "FeatureCollection",
  metadata: { source: "Reference VIIRS Schema (Hubungkan NASA FIRMS MAP_KEY untuk live)" },
  features: [
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [104.124, -1.2485] },
      properties: {
        external_id: "DEMO_VIIRS_TJT_01",
        source_sensor: "VIIRS_SNPP_NRT",
        acq_datetime: new Date().toISOString(),
        confidence: "high",
        frp: 24.6,
        in_peatland: true,
        regency_code: "1506",
        regency_name: "Kabupaten Tanjung Jabung Timur",
        district_name: "Berbak",
        village_name: "Rantau Rasau / Penyangga TNBS",
        wind_direction_deg: 315,
        wind_speed_kmh: 14.2,
        verification_status: "unverified",
      },
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [103.842, -1.725] },
      properties: {
        external_id: "DEMO_VIIRS_MRJ_01",
        source_sensor: "VIIRS_SNPP_NRT",
        acq_datetime: new Date().toISOString(),
        confidence: "high",
        frp: 19.2,
        in_peatland: true,
        regency_code: "1505",
        regency_name: "Kabupaten Muaro Jambi",
        district_name: "Sungai Gelam",
        village_name: "Gambut Jaya",
        wind_direction_deg: 295,
        wind_speed_kmh: 10.5,
        verification_status: "confirmed_fire",
      },
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [103.318, -1.041] },
      properties: {
        external_id: "DEMO_VIIRS_TJB_01",
        source_sensor: "VIIRS_NOAA20_NRT",
        acq_datetime: new Date().toISOString(),
        confidence: "nominal",
        frp: 8.9,
        in_peatland: true,
        regency_code: "1507",
        regency_name: "Kabupaten Tanjung Jabung Barat",
        district_name: "Bram Itam",
        village_name: "Bram Itam Raya",
        wind_direction_deg: 300,
        wind_speed_kmh: 11.0,
        verification_status: "unverified",
      },
    },
  ],
};

export const DEMO_TURBIDITY_FC: GeoJsonCollection = {
  type: "FeatureCollection",
  metadata: { source: "Copernicus Sentinel-2 L2A (NDTI SCL Cloud Masked)" },
  features: [
    {
      type: "Feature",
      geometry: { type: "LineString", coordinates: [[102.21, -2.09], [102.27, -2.065], [102.34, -2.03]] },
      properties: {
        segment_code: "S2-MRG-01",
        river_name: "Batang Merangin (Hulu Bangko)",
        sub_watershed: "Sub-DAS Batang Merangin",
        regency_code: "1502",
        regency_name: "Kabupaten Merangin",
        cloud_cover_pct: 14.2,
        status: "anomaly_high",
        ndti_mean: 0.24,
        ndti_anomaly_zscore: 2.85,
        pdam_downstream_note: "Berpotensi memengaruhi intake PDAM Tirta Buana Merangin",
      },
    },
    {
      type: "Feature",
      geometry: { type: "LineString", coordinates: [[102.64, -2.33], [102.71, -2.3], [102.79, -2.24]] },
      properties: {
        segment_code: "S2-SRL-01",
        river_name: "Batang Tembesi (Koridor Sarolangun)",
        sub_watershed: "Sub-DAS Batang Tembesi",
        regency_code: "1503",
        regency_name: "Kabupaten Sarolangun",
        cloud_cover_pct: 18.6,
        status: "anomaly_high",
        ndti_mean: 0.21,
        ndti_anomaly_zscore: 2.34,
        pdam_downstream_note: "Dekat koridor air baku PDAM Tirta Sako Batuah Sarolangun",
      },
    },
    {
      type: "Feature",
      geometry: { type: "LineString", coordinates: [[102.38, -1.48], [102.45, -1.46], [102.56, -1.49]] },
      properties: {
        segment_code: "S2-TBO-01",
        river_name: "Batang Tebo (Muara Tebo)",
        sub_watershed: "Sub-DAS Batang Tebo",
        regency_code: "1508",
        regency_name: "Kabupaten Tebo",
        cloud_cover_pct: 74.5,
        status: "cloud_obscured",
        ndti_mean: null,
        ndti_anomaly_zscore: null,
        pdam_downstream_note: "Citra optik tertutup awan >60% — tidak ada interpolasi palsu",
      },
    },
    {
      type: "Feature",
      geometry: { type: "LineString", coordinates: [[103.54, -1.62], [103.61, -1.59], [103.7, -1.56]] },
      properties: {
        segment_code: "S2-KJB-01",
        river_name: "Sungai Batanghari (Intake Kota Jambi)",
        sub_watershed: "DAS Batanghari Hilir Perkotaan",
        regency_code: "1571",
        regency_name: "Kota Jambi",
        cloud_cover_pct: 12.1,
        status: "normal",
        ndti_mean: 0.12,
        ndti_anomaly_zscore: 0.42,
        pdam_downstream_note: "Area layanan intake Perumda Air Minum Tirta Mayang",
      },
    },
  ],
};

export const DEMO_REPORTS_FC: GeoJsonCollection = {
  type: "FeatureCollection",
  metadata: { privacy_policy: "Grid ~1.1 km; EXIF dihapus otomatis." },
  features: [
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [103.84, -1.72] },
      properties: {
        id: "11111111-1111-4111-8111-111111111101",
        category: "peat_fire",
        severity: 4,
        regency_code: "1505",
        regency_name: "Kabupaten Muaro Jambi",
        description: "MPA Sungai Gelam mengonfirmasi asap putih tipis dari lahan gambut; tim darat bergerak ke sekat kanal terdekat.",
        public_grid_id: "JMB-G172S-10384E",
        verification_status: "verified",
        reporter_tier: "verified_mpa",
        synced_at: new Date().toISOString(),
      },
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [102.27, -2.07] },
      properties: {
        id: "11111111-1111-4111-8111-111111111102",
        category: "river_turbidity",
        severity: 4,
        regency_code: "1502",
        regency_name: "Kabupaten Merangin",
        description: "Air Batang Merangin berubah cokelat pekat sejak subuh; warga bantaran melaporkan kekeruhan tinggi.",
        public_grid_id: "JMB-G207S-10227E",
        verification_status: "pending",
        reporter_tier: "public",
        synced_at: new Date().toISOString(),
      },
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [102.12, -1.49] },
      properties: {
        id: "11111111-1111-4111-8111-111111111103",
        category: "flood_level",
        severity: 3,
        regency_code: "1509",
        regency_name: "Kabupaten Bungo",
        water_level_cm: 285,
        description: "Papan duga jembatan hulu Batang Bungo naik +35 cm setelah hujan lebat semalam.",
        public_grid_id: "JMB-G149S-10212E",
        verification_status: "verified",
        reporter_tier: "verified_mpa",
        synced_at: new Date().toISOString(),
      },
    },
  ],
};

/**
 * Memanggil 5 API publik internet yang mendukung CORS langsung dari browser
 * saat backend FastAPI tidak aktif — memastikan website selalu hidup 100% real-time!
 */
export async function fetchDirectPublicApis(): Promise<LivePublicFeedBundle> {
  const lats = JAMBI_REGENCIES.map((r) => r.center_lat).join(",");
  const lons = JAMBI_REGENCIES.map((r) => r.center_lon).join(",");
  const flLats = GLOFAS_META.map((s) => s.latitude).join(",");
  const flLons = GLOFAS_META.map((s) => s.longitude).join(",");

  const [wxRes, aqRes, flRes, eonetRes, stacRes] = await Promise.allSettled([
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&past_days=2&forecast_days=4&timezone=Asia%2FJakarta`
    ).then((r) => (r.ok ? r.json() : null)),
    fetch(
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lons}&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,ozone,us_aqi,european_aqi&timezone=Asia%2FJakarta`
    ).then((r) => (r.ok ? r.json() : null)),
    fetch(
      `https://flood-api.open-meteo.com/v1/flood?latitude=${flLats}&longitude=${flLons}&daily=river_discharge,river_discharge_mean,river_discharge_max&past_days=2&forecast_days=7`
    ).then((r) => (r.ok ? r.json() : null)),
    fetch("https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=10&bbox=95,-11,141,6").then(
      (r) => (r.ok ? r.json() : null)
    ),
    fetch("https://planetarycomputer.microsoft.com/api/stac/v1/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        collections: ["sentinel-2-l2a"],
        bbox: [101.8, -2.35, 104.2, -1.05],
        limit: 4,
        sortby: [{ field: "properties.datetime", direction: "desc" }],
      }),
    }).then((r) => (r.ok ? r.json() : null)),
  ]);

  const wxData = wxRes.status === "fulfilled" && Array.isArray(wxRes.value) ? wxRes.value : [];
  const aqData = aqRes.status === "fulfilled" && Array.isArray(aqRes.value) ? aqRes.value : [];
  const flData = flRes.status === "fulfilled" && Array.isArray(flRes.value) ? flRes.value : [];
  const eonetRaw = eonetRes.status === "fulfilled" ? eonetRes.value : null;
  const stacRaw = stacRes.status === "fulfilled" ? stacRes.value : null;

  const regencies_env: RegencyEnvironment[] = JAMBI_REGENCIES.map((reg, idx) => {
    const w = wxData[idx];
    const aq = aqData[idx];
    const curW = w?.current ?? {};
    const dailyW = w?.daily ?? {};
    const curAq = aq?.current ?? {};
    const rainArr: number[] = Array.isArray(dailyW.precipitation_sum)
      ? dailyW.precipitation_sum.map((v: unknown) => (typeof v === "number" ? Math.round(v * 10) / 10 : 0))
      : [];
    const rain24 = rainArr.length >= 3 ? rainArr[2] : 12.0;
    const rain72 = rainArr.length >= 3 ? Math.round((rainArr[0] + rainArr[1] + rainArr[2]) * 10) / 10 : 34.0;
    const pm25 = typeof curAq.pm2_5 === "number" ? Math.round(curAq.pm2_5 * 10) / 10 : null;
    const ispu = classifyIspu(pm25);

    const forecast_days =
      Array.isArray(dailyW.time) && dailyW.time.length >= 3
        ? dailyW.time.slice(2, 6).map((dt: string, i: number) => {
            const offset = i + 2;
            const wc = typeof dailyW.weather_code?.[offset] === "number" ? dailyW.weather_code[offset] : 2;
            return {
              date: dt,
              weather_code: wc,
              weather_label: wmoLabel(wc),
              temp_max_c: typeof dailyW.temperature_2m_max?.[offset] === "number" ? dailyW.temperature_2m_max[offset] : null,
              temp_min_c: typeof dailyW.temperature_2m_min?.[offset] === "number" ? dailyW.temperature_2m_min[offset] : null,
              precipitation_mm: rainArr[offset] ?? 0,
              precipitation_prob_pct:
                typeof dailyW.precipitation_probability_max?.[offset] === "number"
                  ? dailyW.precipitation_probability_max[offset]
                  : null,
            };
          })
        : [];

    const wcNow = typeof curW.weather_code === "number" ? curW.weather_code : 2;
    return {
      ...reg,
      temperature_c: typeof curW.temperature_2m === "number" ? curW.temperature_2m : 29.0,
      apparent_temperature_c: typeof curW.apparent_temperature === "number" ? curW.apparent_temperature : 32.0,
      humidity_pct: typeof curW.relative_humidity_2m === "number" ? Math.round(curW.relative_humidity_2m) : 80,
      precipitation_now_mm: typeof curW.precipitation === "number" ? curW.precipitation : 0,
      wind_speed_kmh: typeof curW.wind_speed_10m === "number" ? curW.wind_speed_10m : 9.0,
      wind_direction_deg: typeof curW.wind_direction_10m === "number" ? curW.wind_direction_10m : 280,
      weather_code: wcNow,
      weather_label: wmoLabel(wcNow),
      rain_24h_mm: rain24,
      rain_72h_mm: rain72,
      flood_risk_level: classifyRainRisk(rain24, rain72),
      forecast_days,
      pm2_5: pm25,
      pm10: typeof curAq.pm10 === "number" ? Math.round(curAq.pm10 * 10) / 10 : null,
      carbon_monoxide: typeof curAq.carbon_monoxide === "number" ? Math.round(curAq.carbon_monoxide) : null,
      nitrogen_dioxide: typeof curAq.nitrogen_dioxide === "number" ? Math.round(curAq.nitrogen_dioxide * 10) / 10 : null,
      ozone: typeof curAq.ozone === "number" ? Math.round(curAq.ozone) : null,
      us_aqi: typeof curAq.us_aqi === "number" ? Math.round(curAq.us_aqi) : null,
      european_aqi: typeof curAq.european_aqi === "number" ? Math.round(curAq.european_aqi) : null,
      ispu_category: ispu.category,
      health_advice: ispu.advice,
      observed_at: curW.time || new Date().toISOString(),
      source_status: w || aq ? "live" : "fallback",
    };
  });

  const river_discharge: RiverDischargeStation[] = GLOFAS_META.map((meta, idx) => {
    const item = flData[idx];
    const dates: string[] = item?.daily?.time ?? ["H-2", "H-1", "Hari Ini", "H+1", "H+2", "H+3", "H+4"];
    const series: number[] = Array.isArray(item?.daily?.river_discharge)
      ? item.daily.river_discharge.map((v: unknown) => (typeof v === "number" ? Math.round(v * 100) / 100 : 0))
      : [42, 44, 46, 48, 45, 43, 41];
    const means: number[] = Array.isArray(item?.daily?.river_discharge_mean)
      ? item.daily.river_discharge_mean.map((v: unknown) => (typeof v === "number" ? Math.round(v * 100) / 100 : 0))
      : series.map((v) => Math.round(v * 0.92 * 100) / 100);
    const todayIdx = Math.min(2, series.length - 1);
    const curr = series[todayIdx] ?? 0;
    const meanNow = means[todayIdx] > 0 ? means[todayIdx] : Math.max(curr, 1);
    const peak = Math.max(...series.slice(todayIdx));
    const ratio = Math.round((curr / meanNow) * 100) / 100;
    const prev = series[Math.max(0, todayIdx - 1)] ?? curr;
    const trend = peak > curr * 1.12 || curr > prev * 1.08 ? "meningkat" : curr < prev * 0.92 ? "menurun" : "stabil";
    const status: RiskLevel = ratio >= 2.2 ? "awas" : ratio >= 1.6 ? "siaga" : ratio >= 1.25 ? "waspada" : "normal";

    return {
      ...meta,
      current_discharge_m3s: curr,
      mean_discharge_m3s: meanNow,
      peak_forecast_m3s: peak,
      ratio_to_mean: ratio,
      trend,
      status,
      dates,
      discharge_series: series,
      mean_series: means,
      source: item ? "Open-Meteo GloFAS v4 (Live Direct)" : "Fallback",
    };
  });

  const natural_events: NaturalEvent[] = Array.isArray(eonetRaw?.events)
    ? eonetRaw.events.map((ev: Record<string, unknown>) => {
        const cats = Array.isArray(ev.categories) ? ev.categories : [];
        const geoms = Array.isArray(ev.geometry) ? ev.geometry : [];
        const latest = geoms[geoms.length - 1] as Record<string, unknown> | undefined;
        const coords = Array.isArray(latest?.coordinates) ? latest.coordinates : [];
        const lon = typeof coords[0] === "number" ? coords[0] : null;
        const lat = typeof coords[1] === "number" ? coords[1] : null;
        const sources = Array.isArray(ev.sources) ? ev.sources : [];
        return {
          id: String(ev.id ?? ""),
          title: String(ev.title ?? "Kejadian Alam"),
          category: String((cats[0] as Record<string, unknown> | undefined)?.title ?? "Natural Event"),
          date: latest?.date ? String(latest.date) : null,
          latitude: lat,
          longitude: lon,
          distance_to_jambi_km: lat !== null && lon !== null ? haversineKm(-1.6101, 103.6131, lat, lon) : null,
          source_url: (sources[0] as Record<string, unknown> | undefined)?.url
            ? String((sources[0] as Record<string, unknown>).url)
            : null,
        };
      })
    : [];

  const sentinel_scenes: SentinelScene[] = Array.isArray(stacRaw?.features)
    ? stacRaw.features.map((feat: Record<string, unknown>) => {
        const props = (feat.properties ?? {}) as Record<string, unknown>;
        const cloud = typeof props["eo:cloud_cover"] === "number" ? Math.round(props["eo:cloud_cover"] * 100) / 100 : 100;
        const usable = cloud < 60;
        return {
          scene_id: String(feat.id ?? "S2-SCENE"),
          acquired_at: String(props.datetime ?? new Date().toISOString()),
          cloud_cover_pct: cloud,
          platform: String(props.platform ?? "SENTINEL-2").toUpperCase(),
          usable_for_ndti: usable,
          note: usable
            ? "Layak untuk komputasi NDTI/NDMI bebas awan."
            : "Tertutup awan >=60% (Cloud Masking SCL: tidak diinterpolasi).",
        };
      })
    : [];

  const sources: PublicSourceStatus[] = [
    {
      id: "open-meteo-weather",
      name: "Open-Meteo Weather Forecast",
      provider: "Open-Meteo (ECMWF / GFS)",
      endpoint: "https://api.open-meteo.com/v1/forecast",
      status: wxData.length > 0 ? "live" : "fallback",
      requires_api_key: false,
      license: "CC BY 4.0",
      note: "Cuaca, suhu, kelembapan, angin, dan curah hujan 11 kab/kota Jambi.",
    },
    {
      id: "open-meteo-air-quality",
      name: "Open-Meteo Air Quality (CAMS)",
      provider: "Copernicus Atmosphere Monitoring Service",
      endpoint: "https://air-quality-api.open-meteo.com/v1/air-quality",
      status: aqData.length > 0 ? "live" : "fallback",
      requires_api_key: false,
      license: "CC BY 4.0",
      note: "PM2.5, PM10, CO, NO2, US AQI & pemetaan indikatif ISPU KLHK.",
    },
    {
      id: "open-meteo-glofas",
      name: "Copernicus GloFAS River Flood",
      provider: "Open-Meteo Flood API / GloFAS v4",
      endpoint: "https://flood-api.open-meteo.com/v1/flood",
      status: flData.length > 0 ? "live" : "fallback",
      requires_api_key: false,
      license: "CC BY 4.0",
      note: "Model debit sungai (m³/s) 9 hari di 6 titik DAS Batanghari.",
    },
    {
      id: "bmkg-open-data",
      name: "BMKG Open Data (Cuaca & TEWS)",
      provider: "BMKG Republik Indonesia",
      endpoint: "https://api.bmkg.go.id/publik/prakiraan-cuaca",
      status: "fallback",
      requires_api_key: false,
      license: "Data Terbuka BMKG",
      note: "Aktif otomatis melalui proxy backend FastAPI (karena kebijakan header CORS BMKG).",
    },
    {
      id: "nasa-eonet",
      name: "NASA EONET v3 Natural Events",
      provider: "NASA Earth Observatory",
      endpoint: "https://eonet.gsfc.nasa.gov/api/v3/events",
      status: natural_events.length > 0 ? "live" : "fallback",
      requires_api_key: false,
      license: "Public Domain (NASA)",
      note: "Pelacak kejadian alam aktif regional Sumatra–Indonesia.",
    },
    {
      id: "planetary-computer-s2",
      name: "Copernicus Sentinel-2 L2A STAC",
      provider: "ESA / Microsoft Planetary Computer",
      endpoint: "https://planetarycomputer.microsoft.com/api/stac/v1/search",
      status: sentinel_scenes.length > 0 ? "live" : "fallback",
      requires_api_key: false,
      license: "Copernicus Open Access",
      note: "Metadata lintasan satelit Sentinel-2 terbaru di atas DAS Batanghari.",
    },
  ];

  return {
    province: "Provinsi Jambi",
    fetched_at: new Date().toISOString(),
    cache_ttl_seconds: 600,
    sources,
    regencies_env,
    river_discharge,
    bmkg: {
      status: "fallback",
      location_label: "Telanaipura, Kota Jambi",
      adm4_code: "15.71.01.1001",
      forecasts: [],
      latest_earthquakes: [],
      attribution: "BMKG (Badan Meteorologi, Klimatologi, dan Geofisika)",
    },
    natural_events,
    sentinel_scenes,
  };
}
