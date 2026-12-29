"use client";

import { useEffect, useState } from "react";
import {
  Camera,
  CloudRain,
  Droplets,
  Flame,
  MapPin,
  ShieldCheck,
  Waves,
  WifiOff,
  Wind,
  X,
} from "lucide-react";
import {
  compressAndStripExifClientSide,
  enqueueOfflineReport,
  generateUuidV4,
} from "@/lib/offlineQueue";
import { postCitizenReport } from "@/lib/api";
import type { CitizenReportDraft, Regency, ReportCategory } from "@/lib/types";

interface OfflineReportModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitted: (queuedOffline: boolean) => void;
  regencies: Regency[];
  pickedCoords: { lat: number; lon: number } | null;
  defaultRegencyCode?: string;
}

const CATEGORIES: Array<{
  value: ReportCategory;
  label: string;
  hint: string;
  Icon: typeof Flame;
}> = [
  { value: "peat_fire", label: "Karhutla Gambut", hint: "Api / bara di lahan gambut", Icon: Flame },
  { value: "smoke", label: "Kabut Asap", hint: "Asap tebal ganggu jarak pandang", Icon: Wind },
  { value: "flood_level", label: "Banjir / TMA", hint: "Luapan air / papan duga", Icon: CloudRain },
  { value: "river_turbidity", label: "Air Sungai Keruh", hint: "Sedimen pekat / air baku", Icon: Droplets },
  { value: "canal_block", label: "Sekat Kanal", hint: "Kondisi sekat kanal gambut", Icon: Waves },
];

export default function OfflineReportModal({
  open,
  onClose,
  onSubmitted,
  regencies,
  pickedCoords,
  defaultRegencyCode,
}: OfflineReportModalProps) {
  const [category, setCategory] = useState<ReportCategory>("peat_fire");
  const [severity, setSeverity] = useState<number>(3);
  const [lat, setLat] = useState<string>(pickedCoords ? String(pickedCoords.lat) : "-1.6101");
  const [lon, setLon] = useState<string>(pickedCoords ? String(pickedCoords.lon) : "103.6131");
  const [regencyCode, setRegencyCode] = useState<string>(defaultRegencyCode || "");
  const [waterLevel, setWaterLevel] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (pickedCoords) {
      setLat(String(pickedCoords.lat));
      setLon(String(pickedCoords.lon));
    }
  }, [pickedCoords]);

  useEffect(() => {
    if (defaultRegencyCode) {
      setRegencyCode(defaultRegencyCode);
      const found = regencies.find((r) => r.regency_code === defaultRegencyCode);
      if (found && !pickedCoords) {
        setLat(String(found.center_lat));
        setLon(String(found.center_lon));
      }
    }
  }, [defaultRegencyCode, pickedCoords, regencies]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setErrorMsg("Browser Anda belum mendukung fitur GPS otomatis.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(5));
        setLon(pos.coords.longitude.toFixed(5));
        setErrorMsg(null);
      },
      () =>
        setErrorMsg(
          "Gagal membaca GPS perangkat. Pastikan izin lokasi aktif atau pilih wilayah dari daftar."
        )
    );
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const cleanDataUrl = await compressAndStripExifClientSide(file);
      setPhotoPreview(cleanDataUrl);
      setErrorMsg(null);
    } catch {
      setErrorMsg("Gagal memproses foto. Silakan pilih file gambar JPG atau PNG.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const latNum = Number(lat);
    const lonNum = Number(lon);
    if (latNum < -2.85 || latNum > -0.65 || lonNum < 101.05 || lonNum > 104.75) {
      setErrorMsg(
        "Koordinat harus berada di dalam wilayah Provinsi Jambi (Lintang -2.85 s.d. -0.65, Bujur 101.05 s.d. 104.75)."
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    const draft: CitizenReportDraft = {
      id: generateUuidV4(),
      client_created_at: new Date().toISOString(),
      category,
      severity,
      latitude: latNum,
      longitude: lonNum,
      regency_code: regencyCode || undefined,
      water_level_cm: waterLevel ? Number(waterLevel) : null,
      description: description.trim(),
      photo_base64: photoPreview,
      reporter_tier: "public",
    };

    try {
      if (!navigator.onLine) {
        await enqueueOfflineReport(draft);
        onSubmitted(true);
        onClose();
        return;
      }
      await postCitizenReport(draft);
      setDescription("");
      setPhotoPreview(null);
      onSubmitted(false);
      onClose();
    } catch {
      await enqueueOfflineReport(draft);
      onSubmitted(true);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-report-title"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 id="modal-report-title" className="text-lg font-bold text-slate-900">
              Lapor Kondisi Lapangan Jambi
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Ramah sinyal lemah (Offline-First IndexedDB) — laporan tersimpan aman di perangkat dan otomatis terkirim saat daring.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Tutup jendela laporan"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-sm">
          {/* Visual Category Picker */}
          <div>
            <span className="mb-2 block text-xs font-semibold text-slate-700">
              1. Pilih Jenis Kejadian
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CATEGORIES.map(({ value, label, hint, Icon }) => {
                const active = category === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setCategory(value)}
                    className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition-all ${
                      active
                        ? "border-teal-600 bg-teal-50/80 text-teal-900 ring-1 ring-teal-600"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? "text-teal-700" : "text-slate-500"}`} />
                    <span className="mt-1.5 text-xs font-semibold">{label}</span>
                    <span className="text-[11px] leading-tight text-slate-500">{hint}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Location & Regency */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">2. Lokasi Kejadian</span>
              <button
                type="button"
                onClick={handleUseGps}
                className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-white px-3 py-1.5 text-xs font-semibold text-teal-700 shadow-xs hover:bg-teal-50"
              >
                <MapPin className="h-3.5 w-3.5" /> Gunakan GPS Saya
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div>
                <label htmlFor="rep-regency" className="mb-1 block text-[11px] font-medium text-slate-600">
                  Kabupaten / Kota
                </label>
                <select
                  id="rep-regency"
                  value={regencyCode}
                  onChange={(e) => {
                    const code = e.target.value;
                    setRegencyCode(code);
                    const found = regencies.find((r) => r.regency_code === code);
                    if (found) {
                      setLat(String(found.center_lat));
                      setLon(String(found.center_lon));
                    }
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-800"
                >
                  <option value="">Deteksi Otomatis</option>
                  {regencies.map((r) => (
                    <option key={r.regency_code} value={r.regency_code}>
                      {r.regency_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="rep-lat" className="mb-1 block text-[11px] font-medium text-slate-600">
                  Lintang (Lat)
                </label>
                <input
                  id="rep-lat"
                  type="number"
                  step="0.00001"
                  required
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-mono text-xs text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="rep-lon" className="mb-1 block text-[11px] font-medium text-slate-600">
                  Bujur (Lon)
                </label>
                <input
                  id="rep-lon"
                  type="number"
                  step="0.00001"
                  required
                  value={lon}
                  onChange={(e) => setLon(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-mono text-xs text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Severity & Water Level */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="rep-sev" className="mb-1 block text-xs font-semibold text-slate-700">
                Tingkat Keparahan (1–5):{" "}
                <span className="font-mono text-teal-700">{severity}/5</span>
              </label>
              <input
                id="rep-sev"
                type="range"
                min={1}
                max={5}
                value={severity}
                onChange={(e) => setSeverity(Number(e.target.value))}
                className="w-full accent-teal-700"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>1 Ringan</span>
                <span>3 Sedang</span>
                <span>5 Darurat</span>
              </div>
            </div>
            <div>
              <label htmlFor="rep-tma" className="mb-1 block text-xs font-semibold text-slate-700">
                Tinggi Muka Air Papan Duga (cm, opsional)
              </label>
              <input
                id="rep-tma"
                type="number"
                min={0}
                max={2000}
                placeholder="Contoh: 245"
                value={waterLevel}
                onChange={(e) => setWaterLevel(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="rep-desc" className="mb-1 block text-xs font-semibold text-slate-700">
              3. Keterangan Singkat Kondisi Lapangan
            </label>
            <textarea
              id="rep-desc"
              required
              minLength={5}
              maxLength={600}
              rows={3}
              placeholder="Contoh: Asap putih tipis terlihat dari kanal gambut Sungai Gelam, angin bertiup ke arah barat laut."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400"
            />
          </div>

          {/* Photo */}
          <div>
            <label
              htmlFor="rep-photo"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
            >
              <Camera className="h-3.5 w-3.5 text-teal-700" /> Foto Lapangan (Opsional • EXIF otomatis dihapus)
            </label>
            <input
              id="rep-photo"
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-teal-700 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-teal-800"
            />
            {photoPreview && (
              <div className="mt-2 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoPreview}
                  alt="Pratinjau foto lapangan yang telah dibersihkan metadata EXIF-nya"
                  className="h-12 w-12 rounded-lg object-cover"
                />
                <span className="text-xs font-medium text-emerald-800">
                  Foto terkompresi &amp; metadata EXIF (GPS/perangkat) telah dihapus di browser Anda.
                </span>
              </div>
            )}
          </div>

          {/* Privacy Guarantee */}
          <div className="flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50/70 p-3 text-xs text-teal-900">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
            <p className="leading-relaxed">
              <strong>Perlindungan Pelapor (Privacy-by-Design):</strong> Koordinat publik otomatis
              dibulatkan ke grid ~1,1 km dan metadata EXIF foto dihapus agar identitas warga &amp; MPA tetap aman.
            </p>
          </div>

          {errorMsg && (
            <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-transform hover:bg-teal-800 active:scale-[0.98] disabled:opacity-60"
            >
              {typeof navigator !== "undefined" && !navigator.onLine && (
                <WifiOff className="h-3.5 w-3.5" />
              )}
              {submitting ? "Menyimpan..." : "Kirim Laporan Lapangan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
