import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Default Leaflet marker assets break under bundlers; point them at the CDN.
const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const SUKHOTHAI_CENTER: [number, number] = [17.0068, 99.8265];

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });

  return null;
}

/**
 * Bug fix (item 4): `MapContainer`'s `center` prop only sets the *initial*
 * view — react-leaflet creates the Leaflet map once on mount and ignores
 * later changes to `center`/`zoom` props entirely. So when "ใช้ตำแหน่ง
 * ปัจจุบัน" updated `lat`/`lng`, the <Marker> did get the new position (that
 * part was always reactive), but the map view itself never moved there — if
 * the device's resolved location was any real distance from the map's
 * frozen initial center (e.g. ไม่ได้ยืนอยู่ในสุโขทัยตอนทดสอบ, or a
 * browser/device that resolves geolocation by IP rather than GPS), the pin
 * rendered off-screen, outside the visible map area, which looked exactly
 * like "no pin appears". This re-centers the view imperatively whenever the
 * coordinates change.
 */
function RecenterOnChange({ lat, lng }: { lat: number | null; lng: number | null }) {
  const map = useMap();

  useEffect(() => {
    if (lat !== null && lng !== null) {
      map.setView([lat, lng], Math.max(map.getZoom(), 16));
    }
  }, [lat, lng, map]);

  return null;
}

/**
 * Same stack as the public SukhothaiCare map (Leaflet + OpenStreetMap tiles),
 * so a pin dropped here lands in the same coordinate system the platform's
 * household-density heatmap already reads from.
 */
export function PinMap({
  lat,
  lng,
  onPick,
}: {
  lat: number | null;
  lng: number | null;
  onPick: (lat: number, lng: number) => void;
}) {
  const [center] = useState<[number, number]>(lat && lng ? [lat, lng] : SUKHOTHAI_CENTER);

  return (
    <div className="rounded-xl overflow-hidden border border-ink-200" style={{ height: 240 }}>
      <MapContainer center={center} style={{ height: "100%", width: "100%" }} zoom={14}>
        {/* CORS tile requests (OSM allows any origin) give the service worker
            a readable 200 to cache instead of an opaque response, which
            browsers count as several MB of quota each. */}
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          crossOrigin="anonymous"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onPick={onPick} />
        <RecenterOnChange lat={lat} lng={lng} />
        {lat !== null && lng !== null && <Marker icon={icon} position={[lat, lng]} />}
      </MapContainer>
    </div>
  );
}
