import { useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { MapPin, LocateFixed } from "lucide-react";
import { THIES_CENTER } from "../utils/format";

// Icône personnalisée (évite les problèmes de résolution d'assets de Leaflet
// avec les bundlers et reprend les couleurs de la marque)
const pinIcon = L.divIcon({
  className: "",
  html: `<svg width="34" height="42" viewBox="0 0 34 42" xmlns="http://www.w3.org/2000/svg">
    <path d="M17 0C7.6 0 0 7.6 0 17c0 12.7 17 25 17 25s17-12.3 17-25C34 7.6 26.4 0 17 0z" fill="#E0633B"/>
    <circle cx="17" cy="17" r="7" fill="#ffffff"/>
  </svg>`,
  iconSize: [34, 42],
  iconAnchor: [17, 42],
});

function ClickHandler({ onChange }) {
  useMapEvents({
    click(e) {
      onChange(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function LocationPicker({ value, onChange }) {
  const [locating, setLocating] = useState(false);
  const position = value || THIES_CENTER;

  function useMyLocation() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange(pos.coords.latitude, pos.coords.longitude);
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs text-cayor-charcoal/60 dark:text-cayor-sand/60 flex items-center gap-1.5">
          <MapPin size={13} /> Cliquez sur la carte ou faites glisser le repère pour préciser votre position
        </p>
        <button
          type="button"
          onClick={useMyLocation}
          className="text-xs font-semibold text-cayor-blue dark:text-cayor-gold hover:underline inline-flex items-center gap-1 shrink-0"
        >
          <LocateFixed size={13} /> {locating ? "Localisation..." : "Me géolocaliser"}
        </button>
      </div>
      <div className="rounded-lg overflow-hidden border border-black/10 dark:border-cayor-borderDark h-56">
        <MapContainer center={[position.lat, position.lng]} zoom={14} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onChange={(lat, lng) => onChange(lat, lng)} />
          <Marker
            position={[position.lat, position.lng]}
            icon={pinIcon}
            draggable
            eventHandlers={{
              dragend: (e) => {
                const { lat, lng } = e.target.getLatLng();
                onChange(lat, lng);
              },
            }}
          />
        </MapContainer>
      </div>
      <p className="text-[11px] text-cayor-charcoal/45 dark:text-cayor-sand/45 mt-1.5">
        Position sélectionnée : {position.lat.toFixed(5)}, {position.lng.toFixed(5)}
      </p>
    </div>
  );
}
