import { useEffect, useMemo, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat";
import { db } from "../lib/db";
import { apiConfigured } from "../lib/api";
import type { RiskLevel } from "../lib/types";
import { BottomNav } from "../components/BottomNav";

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

  const [showServerApproved, setShowServerApproved] = useState(false);
  const [serverFeatures, setServerFeatures] = useState<ServerFeature[]>([]);
  const [serverError, setServerError] = useState<string | null>(null);

  const localHouseholds = useLiveQuery(() => db.households.toArray(), []) ?? [];

  const localPoints = useMemo(() => {
    return localHouseholds
      .filter((h) => h.location.lat != null && h.location.lng != null)
      .map((h) => {
        const intensity = h.members.reduce((sum, m) => sum + (RISK_WEIGHT[m.riskLevel ?? "unset"] ?? RISK_WEIGHT.unset), 0);
        return { lat: h.location.lat as number, lng: h.location.lng as number, intensity, memberCount: h.members.length, displayCode: h.displayCode };
      });
  }, [localHouseholds]);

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
    <div className="h-full flex flex-col bg-ink-50">
      <div className="flex-shrink-0 bg-white border-b border-ink-100 px-4 py-3 tablet:px-8">
        <div className="text-sm font-bold text-ink-900">แผนที่ความหนาแน่นกลุ่มเปราะบาง</div>
        <div className="text-[11px] text-ink-400">
          {activePoints.length} ครัวเรือน &middot; น้ำหนักจุดตามระดับความเสี่ยง + จำนวนสมาชิก
        </div>
      </div>

      <div className="flex-shrink-0 flex gap-2 px-4 py-2.5 tablet:px-8">
        <button
          onClick={() => setShowServerApproved(false)}
          className={`text-[12px] font-semibold rounded-full px-3 py-1.5 ${
            !showServerApproved ? "bg-primary text-white" : "bg-white text-ink-700 border border-ink-200"
          }`}
        >
          ข้อมูลในเครื่องนี้ (ทั้งหมด)
        </button>
        <button
          onClick={() => setShowServerApproved(true)}
          disabled={!apiConfigured}
          className={`text-[12px] font-semibold rounded-full px-3 py-1.5 ${
            showServerApproved ? "bg-primary text-white" : "bg-white text-ink-700 border border-ink-200"
          } ${!apiConfigured ? "opacity-40" : ""}`}
        >
          เฉพาะที่อนุมัติแล้ว (จากเซิร์ฟเวอร์)
        </button>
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
      </div>

      <BottomNav active="heatmap" />
    </div>
  );
}
