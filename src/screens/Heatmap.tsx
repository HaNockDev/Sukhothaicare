import type { RiskLevel } from "@/lib/types";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import L from "leaflet";

import "leaflet/dist/leaflet.css";
import "leaflet.heat";
import { db } from "@/lib/db";
import { apiConfigured } from "@/lib/api";
import { AppShell } from "@/components/AppShell";
import { LargeTitleBar } from "@/components/ios/LargeTitleBar";
import { SegmentedControl } from "@/components/ios/SegmentedControl";

const SUKHOTHAI_CENTER: [number, number] = [17.0068, 99.8265];

// Per the design agreed on earlier ("ครัวเรือน (1 หมุด) ⟶ ผู้เปราะบางหลายคน
// ในบ้านนั้น เพื่อดูความหนาแน่นได้ด้วย") — each household contributes one heat
// point whose intensity is the sum of its members' risk weights, so a
// household with several critical_red members reads "hotter" than one with a
// single low_white member.
const RISK_WEIGHT: Record<RiskLevel | "unset", number> = {
  critical_red: 1,
  high_yellow: 0.6,
  low_white: 0.25,
  unset: 0.15,
};

type ServerFeature = {
  geometry: { type: "Point"; coordinates: [number, number] };
  properties: { displayCode: string; memberCount: number; highestRiskLevel: RiskLevel | null };
};

export default function Heatmap() {
  const mapElRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const heatLayerRef = useRef<L.HeatLayer | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);
  const meMarkerRef = useRef<L.CircleMarker | null>(null);

  const [showServerApproved, setShowServerApproved] = useState(false);
  const [serverFeatures, setServerFeatures] = useState<ServerFeature[]>([]);
  const [serverError, setServerError] = useState<string | null>(null);
  // Item 2: "ตำแหน่งปัจจุบันมีให้กดในส่วนแผนที่ด้วย" — same
  // navigator.geolocation pattern as Step2Pin's "ใช้ตำแหน่งปัจจุบัน"
  // button, but recentering this screen's Leaflet map instead of moving a
  // pin, since there's no household being edited here.
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("อุปกรณ์นี้ไม่รองรับการระบุตำแหน่ง");

      return;
    }
    setLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const { latitude, longitude } = pos.coords;

        mapRef.current?.setView([latitude, longitude], 15);
        if (meMarkerRef.current) {
          meMarkerRef.current.setLatLng([latitude, longitude]);
        } else if (mapRef.current) {
          meMarkerRef.current = L.circleMarker([latitude, longitude], {
            radius: 7,
            color: "#fff",
            weight: 2,
            fillColor: "#0A6CBF",
            fillOpacity: 1,
          })
            .bindTooltip("ตำแหน่งของคุณ")
            .addTo(mapRef.current);
        }
      },
      (err) => {
        setLocating(false);
        setLocationError(
          err.code === err.PERMISSION_DENIED
            ? "ไม่ได้รับอนุญาตให้เข้าถึงตำแหน่ง กรุณาอนุญาตการใช้ตำแหน่งในเบราว์เซอร์"
            : "ไม่สามารถระบุตำแหน่งได้ ลองใหม่อีกครั้ง"
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const liveHouseholds = useLiveQuery(() => db.households.toArray(), []);

  const localPoints = useMemo(() => {
    return (liveHouseholds ?? [])
      .filter((h) => h.location.lat != null && h.location.lng != null)
      .map((h) => {
        const intensity = h.members.reduce((sum, m) => sum + (RISK_WEIGHT[m.riskLevel ?? "unset"] ?? RISK_WEIGHT.unset), 0);

        return { lat: h.location.lat as number, lng: h.location.lng as number, intensity, memberCount: h.members.length, displayCode: h.displayCode };
      });
  }, [liveHouseholds]);

  // Pulls the public, PDPA-filtered feed from the test backend (docs/API.md
  // §7) — only meaningful once a few households have been synced + approved
  // there. No-ops quietly if VITE_API_BASE_URL isn't configured.
  useEffect(() => {
    if (!showServerApproved || !apiConfigured) return;
    const base = import.meta.env.VITE_API_BASE_URL as string;

    fetch(`${base}/map/vulnerable-households.geojson`)
      .then((r) => r.json())
      .then((geo) => {
        setServerFeatures(geo.features ?? []);
        setServerError(null);
      })
      .catch((e) => setServerError(e instanceof Error ? e.message : "โหลดข้อมูลจากเซิร์ฟเวอร์ไม่สำเร็จ"));
  }, [showServerApproved]);

  const serverPoints = useMemo(() => {
    return serverFeatures.map((f) => ({
      lat: f.geometry.coordinates[1],
      lng: f.geometry.coordinates[0],
      intensity: (f.properties.memberCount || 1) * (RISK_WEIGHT[f.properties.highestRiskLevel ?? "unset"] ?? 0.3),
      memberCount: f.properties.memberCount,
      displayCode: f.properties.displayCode,
    }));
  }, [serverFeatures]);

  const activePoints = showServerApproved ? serverPoints : localPoints;

  // init map once
  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;
    const map = L.map(mapElRef.current).setView(SUKHOTHAI_CENTER, 12);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      // CORS, so the service worker caches a readable 200 (see PinMap.tsx).
      crossOrigin: "anonymous",
    }).addTo(map);
    mapRef.current = map;
    markersRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // redraw heat layer + markers whenever the active dataset changes
  useEffect(() => {
    const map = mapRef.current;

    if (!map) return;

    if (heatLayerRef.current) {
      map.removeLayer(heatLayerRef.current);
      heatLayerRef.current = null;
    }
    markersRef.current?.clearLayers();

    if (activePoints.length === 0) return;

    heatLayerRef.current = L.heatLayer(
      activePoints.map((p) => [p.lat, p.lng, p.intensity]),
      { radius: 32, blur: 22, maxZoom: 16, max: 2.5 }
    ).addTo(map);

    for (const p of activePoints) {
      L.circleMarker([p.lat, p.lng], { radius: 3, color: "#0A6CBF", fillOpacity: 0.9 })
        .bindTooltip(`${p.displayCode ?? "(ยังไม่ sync)"} · ${p.memberCount} คน`)
        .addTo(markersRef.current!);
    }
  }, [activePoints]);

  return (
    <AppShell active="heatmap">
      <div className="flex-1 min-h-0 flex flex-col bg-ink-50">
        <LargeTitleBar
          subtitle={`${activePoints.length} ครัวเรือน · น้ำหนักจุดตามระดับความเสี่ยง + จำนวนสมาชิก`}
          title="แผนที่ความหนาแน่น"
        />

        <div className="flex-shrink-0 px-4 py-2.5 tablet:px-8">
          <SegmentedControl
            options={[
              { value: "local" as const, label: "ข้อมูลในเครื่องนี้" },
              { value: "server" as const, label: "เฉพาะที่อนุมัติแล้ว", disabled: !apiConfigured },
            ]}
            value={showServerApproved ? "server" : "local"}
            onChange={(v) => setShowServerApproved(v === "server")}
          />
        </div>

        {!apiConfigured && (
          <div className="flex-shrink-0 mx-4 mb-2 tablet:mx-8 text-[11px] text-ink-400">
            ยังไม่ได้ตั้งค่า VITE_API_BASE_URL — แสดงได้เฉพาะข้อมูลในเครื่องนี้
          </div>
        )}
        {showServerApproved && serverError && (
          <div className="flex-shrink-0 mx-4 mb-2 tablet:mx-8 text-[11px] text-danger">{serverError}</div>
        )}

        <div className="flex-1 min-h-0 relative">
          <div ref={mapElRef} className="absolute inset-0" />
          <button
            aria-label="ใช้ตำแหน่งปัจจุบัน"
            className="absolute bottom-4 right-4 z-[1000] w-11 h-11 rounded-full bg-white shadow-lg border border-ink-100 flex items-center justify-center text-primary disabled:opacity-60"
            disabled={locating}
            type="button"
            onClick={useCurrentLocation}
          >
            <svg fill="none" height="20" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="20">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            </svg>
          </button>
          {locationError && (
            <div className="absolute bottom-[72px] right-4 left-4 z-[1000] bg-white border border-danger/30 rounded-xl px-3 py-2 text-[11px] text-danger shadow-card">
              {locationError}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
