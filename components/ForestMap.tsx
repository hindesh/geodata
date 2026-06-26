"use client";
import { useEffect, useState } from "react";
import { forestProjects, ForestProject } from "@/lib/geodata";

const statusColor: Record<string, string> = {
  certified: "#15803d",
  "in-review": "#d97706",
  monitoring: "#2563eb",
};

const riskFill: Record<string, string> = {
  low: "#bbf7d0",
  medium: "#fef9c3",
  high: "#fee2e2",
};

export default function ForestMap() {
  const [selected, setSelected] = useState<ForestProject | null>(null);
  const [MapComponents, setMapComponents] = useState<{
    MapContainer: React.ComponentType<any>;
    TileLayer: React.ComponentType<any>;
    CircleMarker: React.ComponentType<any>;
    Popup: React.ComponentType<any>;
    Tooltip: React.ComponentType<any>;
  } | null>(null);

  useEffect(() => {
    import("react-leaflet").then((rl) => {
      setMapComponents({
        MapContainer: rl.MapContainer,
        TileLayer: rl.TileLayer,
        CircleMarker: rl.CircleMarker,
        Popup: rl.Popup,
        Tooltip: rl.Tooltip,
      });
    });
    import("leaflet/dist/leaflet.css");
  }, []);

  if (!MapComponents) {
    return (
      <div className="w-full h-full rounded-xl bg-green-50 flex items-center justify-center text-green-700">
        Loading map…
      </div>
    );
  }

  const { MapContainer, TileLayer, CircleMarker, Popup, Tooltip } = MapComponents;

  return (
    <MapContainer
      center={[10, 20]}
      zoom={2}
      style={{ height: "100%", width: "100%", borderRadius: "0.75rem" }}
      scrollWheelZoom
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {forestProjects.map((p) => (
        <CircleMarker
          key={p.id}
          center={[p.lat, p.lng]}
          radius={Math.max(8, Math.sqrt(p.areHa / 5000))}
          pathOptions={{
            color: statusColor[p.status],
            fillColor: riskFill[p.deforestationRisk],
            fillOpacity: 0.85,
            weight: 2,
          }}
          eventHandlers={{ click: () => setSelected(p) }}
        >
          <Tooltip>{p.name}</Tooltip>
          <Popup>
            <div className="min-w-[200px]">
              <p className="font-bold text-base text-green-900 mb-1">{p.name}</p>
              <p className="text-xs text-gray-500 mb-2">{p.country} · {p.forestType}</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                <span className="text-gray-500">Area</span>
                <span className="font-medium">{p.areHa.toLocaleString()} ha</span>
                <span className="text-gray-500">Carbon</span>
                <span className="font-medium">{(p.carbonTonnes / 1_000_000).toFixed(2)}M tCO₂e</span>
                <span className="text-gray-500">NDVI baseline</span>
                <span className="font-medium">{p.ndviBaseline}</span>
                <span className="text-gray-500">NDVI current</span>
                <span className={`font-medium ${p.ndviCurrent >= p.ndviBaseline ? "text-green-700" : "text-red-600"}`}>
                  {p.ndviCurrent}
                </span>
                <span className="text-gray-500">Risk</span>
                <span className="font-medium capitalize">{p.deforestationRisk}</span>
                <span className="text-gray-500">Status</span>
                <span className="font-medium capitalize">{p.status.replace("-", " ")}</span>
              </div>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
