"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Compass, Layers, Map as MapIcon, Satellite } from "lucide-react";
import type { GeoJsonCollection, NaturalEvent, RegencyEnvironment } from "@/lib/types";

interface JambiMapProps {
  hotspots: GeoJsonCollection;
  turbidity: GeoJsonCollection;
  reports: GeoJsonCollection;
  regenciesEnv: RegencyEnvironment[];
  naturalEvents: NaturalEvent[];
  showStations: boolean;
  showHotspots: boolean;
  showTurbidity: boolean;
  showReports: boolean;
  selectedRegencyCode: string;
  focusCoords: [number, number] | null;
  onSelectRegency?: (regencyCode: string) => void;
  onMapClickPick?: (lat: number, lon: number) => void;
}

type BasemapId = "street" | "satellite" | "topo";

const BASEMAPS: Record<BasemapId, { label: string; tiles: string[]; attribution: string }> = {
  street: {
    label: "Peta Standar",
    tiles: [
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
    ],
    attribution: "© Esri, OpenStreetMap contributors | BatanghariWatch",
  },
  satellite: {
    label: "Satelit",
    tiles: [
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    ],
    attribution: "© Esri, Maxar, Earthstar Geographics | BatanghariWatch",
  },
  topo: {
    label: "Topografi DAS",
    tiles: [
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
    ],
    attribution: "© Esri, USGS, NOAA | BatanghariWatch",
  },
};

const EMPTY_FC: GeoJsonCollection = { type: "FeatureCollection", features: [] };

export default function JambiMap({
  hotspots,
  turbidity,
  reports,
  regenciesEnv,
  naturalEvents,
  showStations,
  showHotspots,
  showTurbidity,
  showReports,
  selectedRegencyCode,
  focusCoords,
  onSelectRegency,
  onMapClickPick,
}: JambiMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [basemap, setBasemap] = useState<BasemapId>("street");
  const [mapReady, setMapReady] = useState(false);

  const pickCallbackRef = useRef(onMapClickPick);
  pickCallbackRef.current = onMapClickPick;
  const selectRegencyRef = useRef(onSelectRegency);
  selectRegencyRef.current = onSelectRegency;

  const stationsGeoJson = useMemo<GeoJsonCollection>(
    () => ({
      type: "FeatureCollection",
      features: regenciesEnv.map((r) => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: [r.center_lon, r.center_lat] },
        properties: {
          regency_code: r.regency_code,
          regency_name: r.regency_name,
          corridor: r.corridor,
          temperature_c: r.temperature_c ?? 29,
          weather_label: r.weather_label,
          pm2_5: r.pm2_5 ?? 0,
          ispu_category: r.ispu_category,
          rain_24h_mm: r.rain_24h_mm,
          flood_risk_level: r.flood_risk_level,
          is_selected: r.regency_code === selectedRegencyCode,
        },
      })),
    }),
    [regenciesEnv, selectedRegencyCode]
  );

  const eonetGeoJson = useMemo<GeoJsonCollection>(
    () => ({
      type: "FeatureCollection",
      features: naturalEvents
        .filter((e) => e.latitude !== null && e.longitude !== null)
        .map((e) => ({
          type: "Feature",
          geometry: { type: "Point", coordinates: [e.longitude as number, e.latitude as number] },
          properties: {
            id: e.id,
            title: e.title,
            category: e.category,
            distance_to_jambi_km: e.distance_to_jambi_km,
          },
        })),
    }),
    [naturalEvents]
  );

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          street: {
            type: "raster",
            tiles: BASEMAPS.street.tiles,
            tileSize: 256,
            attribution: BASEMAPS.street.attribution,
          },
          satellite: {
            type: "raster",
            tiles: BASEMAPS.satellite.tiles,
            tileSize: 256,
            attribution: BASEMAPS.satellite.attribution,
          },
          topo: {
            type: "raster",
            tiles: BASEMAPS.topo.tiles,
            tileSize: 256,
            attribution: BASEMAPS.topo.attribution,
          },
        },
        layers: [
          { id: "basemap-street", type: "raster", source: "street", layout: { visibility: "visible" } },
          { id: "basemap-satellite", type: "raster", source: "satellite", layout: { visibility: "none" } },
          { id: "basemap-topo", type: "raster", source: "topo", layout: { visibility: "none" } },
        ],
      },
      center: [102.85, -1.66],
      zoom: 7.35,
      maxBounds: [
        [100.2, -3.6],
        [105.6, -0.05],
      ],
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), "top-right");

    map.on("style.load", () => {
      if (map.getSource("turbidity")) return;
      map.addSource("turbidity", { type: "geojson", data: turbidity as never });
      map.addSource("stations", { type: "geojson", data: stationsGeoJson as never });
      map.addSource("hotspots", { type: "geojson", data: hotspots as never });
      map.addSource("reports", { type: "geojson", data: reports as never });
      map.addSource("eonet", { type: "geojson", data: eonetGeoJson as never });

      map.addLayer({
        id: "turbidity-line",
        type: "line",
        source: "turbidity",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-width": 6,
          "line-color": [
            "match",
            ["get", "status"],
            "anomaly_high",
            "#dc2626",
            "elevated",
            "#d97706",
            "normal",
            "#059669",
            "#64748b",
          ],
          "line-dasharray": [
            "case",
            ["==", ["get", "status"], "cloud_obscured"],
            ["literal", [2, 2]],
            ["literal", [1, 0]],
          ],
        },
      });

      map.addLayer({
        id: "stations-circle",
        type: "circle",
        source: "stations",
        paint: {
          "circle-radius": ["case", ["get", "is_selected"], 11, 8],
          "circle-color": [
            "match",
            ["get", "flood_risk_level"],
            "awas",
            "#dc2626",
            "siaga",
            "#ea580c",
            "waspada",
            "#d97706",
            "#0f766e",
          ],
          "circle-stroke-width": ["case", ["get", "is_selected"], 3.5, 2.2],
          "circle-stroke-color": "#ffffff",
          "circle-opacity": 0.92,
        },
      });

      map.addLayer({
        id: "hotspots-circle",
        type: "circle",
        source: "hotspots",
        paint: {
          "circle-radius": [
            "interpolate",
            ["linear"],
            ["coalesce", ["get", "frp"], 5],
            3,
            7,
            25,
            13,
          ],
          "circle-color": [
            "match",
            ["get", "confidence"],
            "high",
            "#ef4444",
            "nominal",
            "#f97316",
            "#eab308",
          ],
          "circle-stroke-width": ["case", ["get", "in_peatland"], 2.8, 1.5],
          "circle-stroke-color": ["case", ["get", "in_peatland"], "#fef08a", "#ffffff"],
          "circle-opacity": 0.9,
        },
      });

      map.addLayer({
        id: "reports-circle",
        type: "circle",
        source: "reports",
        paint: {
          "circle-radius": 7.5,
          "circle-color": "#0284c7",
          "circle-stroke-width": 2.2,
          "circle-stroke-color": "#ffffff",
        },
      });

      const pointerLayers = ["stations-circle", "hotspots-circle", "turbidity-line", "reports-circle"];
      for (const layerId of pointerLayers) {
        map.on("mouseenter", layerId, () => {
          map.getCanvas().style.cursor = "pointer";
        });
        map.on("mouseleave", layerId, () => {
          map.getCanvas().style.cursor = "";
        });
      }

      map.on("click", "stations-circle", (e) => {
        const f = e.features?.[0];
        if (!f?.properties) return;
        const p = f.properties;
        if (selectRegencyRef.current && p.regency_code) {
          selectRegencyRef.current(String(p.regency_code));
        }
        new maplibregl.Popup({ offset: 12 })
          .setLngLat(e.lngLat)
          .setHTML(
            `<div style="font-size:12px;color:#0f172a;max-width:250px;line-height:1.45">
              <div style="font-weight:700;font-size:13px;color:#0f766e">${p.regency_name}</div>
              <div style="color:#64748b;margin-bottom:6px">${p.corridor}</div>
              <div>Cuaca: <b>${p.temperature_c}°C</b> • ${p.weather_label}</div>
              <div>Udara (PM2.5): <b>${p.pm2_5} µg/m³</b> (ISPU: <b>${p.ispu_category}</b>)</div>
              <div>Hujan 24 jam: <b>${p.rain_24h_mm} mm</b> (${String(p.flood_risk_level).toUpperCase()})</div>
            </div>`
          )
          .addTo(map);
      });

      map.on("click", "hotspots-circle", (e) => {
        const f = e.features?.[0];
        if (!f?.properties) return;
        const p = f.properties;
        new maplibregl.Popup({ offset: 10 })
          .setLngLat(e.lngLat)
          .setHTML(
            `<div style="font-size:12px;color:#0f172a;max-width:250px;line-height:1.45">
              <div style="font-weight:700;color:#dc2626">Titik Panas VIIRS (${p.confidence})</div>
              <div>${p.village_name || "-"}, Kec. ${p.district_name || "-"}</div>
              <div style="color:#475569;margin-bottom:4px">${p.regency_name || ""}</div>
              <div>FRP: <b>${p.frp} MW</b> • Gambut: <b>${p.in_peatland ? "YA (KHG)" : "Non-Gambut"}</b></div>
              <div>Angin: ${p.wind_speed_kmh || "-"} km/j (${p.wind_direction_deg || "-"}°)</div>
              <div>Status: <b>${p.verification_status}</b></div>
            </div>`
          )
          .addTo(map);
      });

      map.on("click", "turbidity-line", (e) => {
        const f = e.features?.[0];
        if (!f?.properties) return;
        const p = f.properties;
        const ndtiText =
          p.status === "cloud_obscured"
            ? "Tertutup awan (&gt;60%) — tidak diinterpolasi"
            : `NDTI: <b>${p.ndti_mean}</b> (z-score: ${p.ndti_anomaly_zscore})`;
        new maplibregl.Popup({ offset: 8 })
          .setLngLat(e.lngLat)
          .setHTML(
            `<div style="font-size:12px;color:#0f172a;max-width:260px;line-height:1.45">
              <div style="font-weight:700;color:#0f172a">${p.river_name}</div>
              <div>Status: <b>${p.status}</b> • Awan: ${p.cloud_cover_pct}%</div>
              <div>${ndtiText}</div>
              <div style="margin-top:4px;color:#475569">${p.pdam_downstream_note || ""}</div>
            </div>`
          )
          .addTo(map);
      });

      map.on("click", "reports-circle", (e) => {
        const f = e.features?.[0];
        if (!f?.properties) return;
        const p = f.properties;
        new maplibregl.Popup({ offset: 10 })
          .setLngLat(e.lngLat)
          .setHTML(
            `<div style="font-size:12px;color:#0f172a;max-width:260px;line-height:1.45">
              <div style="font-weight:700;color:#0284c7">Laporan Warga (${p.category})</div>
              <div style="color:#475569;margin-bottom:4px">${p.regency_name} • Grid: <code>${p.public_grid_id}</code></div>
              <div>${p.description}</div>
              <div style="margin-top:6px;font-size:11px;color:#0f766e">Privasi aktif: EXIF dihapus &amp; grid ~1,1 km</div>
            </div>`
          )
          .addTo(map);
      });

      map.on("click", (e) => {
        const hit = map.queryRenderedFeatures(e.point, {
          layers: pointerLayers,
        });
        if (hit.length === 0 && pickCallbackRef.current) {
          pickCallbackRef.current(
            Number(e.lngLat.lat.toFixed(5)),
            Number(e.lngLat.lng.toFixed(5))
          );
        }
      });

      setMapReady(true);
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const st = map.getSource("stations") as maplibregl.GeoJSONSource | undefined;
    const hs = map.getSource("hotspots") as maplibregl.GeoJSONSource | undefined;
    const tb = map.getSource("turbidity") as maplibregl.GeoJSONSource | undefined;
    const rp = map.getSource("reports") as maplibregl.GeoJSONSource | undefined;

    st?.setData((showStations ? stationsGeoJson : EMPTY_FC) as never);
    hs?.setData((showHotspots ? hotspots : EMPTY_FC) as never);
    tb?.setData((showTurbidity ? turbidity : EMPTY_FC) as never);
    rp?.setData((showReports ? reports : EMPTY_FC) as never);
  }, [
    mapReady,
    stationsGeoJson,
    hotspots,
    turbidity,
    reports,
    showStations,
    showHotspots,
    showTurbidity,
    showReports,
  ]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    (["street", "satellite", "topo"] as BasemapId[]).forEach((id) => {
      map.setLayoutProperty(`basemap-${id}`, "visibility", id === basemap ? "visible" : "none");
    });
  }, [basemap, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (focusCoords) {
      map.flyTo({ center: focusCoords, zoom: 9.2, duration: 850 });
    } else {
      map.flyTo({ center: [102.85, -1.66], zoom: 7.35, duration: 850 });
    }
  }, [focusCoords, mapReady]);

  return (
    <div className="relative h-[470px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm sm:h-[520px]">
      <div ref={containerRef} className="h-full w-full" />

      {/* Basemap Switcher */}
      <div className="absolute left-3 top-3 z-10 flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white/95 p-1 shadow-sm backdrop-blur">
        {(
          [
            { id: "street", label: "Standar", Icon: MapIcon },
            { id: "satellite", label: "Satelit", Icon: Satellite },
            { id: "topo", label: "Topografi", Icon: Layers },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setBasemap(id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              basemap === id
                ? "bg-teal-700 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Reset View Button */}
      <button
        type="button"
        onClick={() => {
          mapRef.current?.flyTo({ center: [102.85, -1.66], zoom: 7.35, duration: 750 });
          onSelectRegency?.("");
        }}
        className="absolute right-12 top-3 z-10 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur hover:bg-slate-50"
        title="Tampilkan seluruh Provinsi Jambi"
      >
        <Compass className="h-3.5 w-3.5 text-teal-700" />
        Reset Jambi
      </button>

      {/* Clean Light Legend */}
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-white/95 px-3.5 py-2.5 text-[11px] text-slate-700 shadow-sm backdrop-blur">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="h-2.5 w-2.5 rounded-full bg-teal-700 ring-2 ring-white" />
            Stasiun 11 Kab/Kota
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-yellow-300" />
            Titik Panas Gambut
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="h-1 w-4 rounded bg-rose-600" />
            Anomali NDTI (putus = Awan &gt;60%)
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-600 ring-2 ring-white" />
            Laporan Warga (Grid ~1 km)
          </span>
        </div>
        <span className="hidden text-[11px] text-slate-500 xl:inline">
          Klik stasiun untuk detail • Klik area peta untuk pilih koordinat
        </span>
      </div>
    </div>
  );
}
