import MapWrapper from "@/components/MapWrapper";
import { forestProjects } from "@/lib/geodata";

const statusMeta: Record<string, { label: string; color: string }> = {
  certified: { label: "Certified", color: "bg-green-700" },
  "in-review": { label: "In Review", color: "bg-amber-500" },
  monitoring: { label: "Monitoring", color: "bg-blue-600" },
};

export default function MapPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1a2e1a]">Forest Project Map</h1>
        <p className="text-gray-500 text-sm mt-1">
          Interactive map of monitored conservation areas. Circle size scales with project area. Click a marker for details.
        </p>
      </div>

      <div className="flex gap-4 flex-col lg:flex-row">
        <div className="flex-1 h-[520px] rounded-xl overflow-hidden border border-green-100 shadow-sm">
          <MapWrapper />
        </div>

        <div className="lg:w-64 space-y-3">
          <div className="bg-white rounded-xl p-4 border border-green-100 shadow-sm">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Legend</p>
            <div className="space-y-2 text-sm">
              <p className="text-xs text-gray-500 font-medium mb-1">Status (border)</p>
              {Object.entries(statusMeta).map(([k, v]) => (
                <div key={k} className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${v.color}`} />
                  <span className="text-gray-700">{v.label}</span>
                </div>
              ))}
              <p className="text-xs text-gray-500 font-medium mb-1 mt-3">Deforestation Risk (fill)</p>
              {[
                { label: "Low", color: "bg-green-200" },
                { label: "Medium", color: "bg-yellow-200" },
                { label: "High", color: "bg-red-200" },
              ].map((r) => (
                <div key={r.label} className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${r.color}`} />
                  <span className="text-gray-700">{r.label}</span>
                </div>
              ))}
              <p className="text-xs text-gray-400 mt-3">Circle radius ∝ √(area ha)</p>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-green-100 shadow-sm">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Projects ({forestProjects.length})
            </p>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {forestProjects.map((p) => (
                <div key={p.id} className="flex items-start gap-2">
                  <span
                    className={`mt-1 w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                      statusMeta[p.status]?.color ?? "bg-gray-400"
                    }`}
                  />
                  <div>
                    <p className="text-xs font-medium text-[#1a2e1a] leading-tight">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.country}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
