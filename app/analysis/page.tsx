"use client";
import { useState, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { forestProjects, generateNDVITimeSeries } from "@/lib/geodata";

export default function AnalysisPage() {
  const [selectedId, setSelectedId] = useState("p001");
  const project = forestProjects.find((p) => p.id === selectedId)!;

  const series = useMemo(() => generateNDVITimeSeries(project.ndviBaseline), [project]);
  const recent = series.slice(-12);

  const alertThreshold = project.ndviBaseline - 0.05;
  const alerts = recent.filter((d) => d.ndvi < alertThreshold);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1a2e1a]">NDVI Time-Series Analysis</h1>
        <p className="text-gray-500 text-sm mt-1">
          Normalized Difference Vegetation Index derived from Sentinel-2 MSI bands B8 (NIR) and B4 (Red)
        </p>
      </div>

      <div className="flex gap-3 mb-6 flex-wrap">
        {forestProjects.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelectedId(p.id)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
              selectedId === p.id
                ? "bg-green-700 text-white border-green-700"
                : "bg-white text-gray-600 border-gray-200 hover:border-green-400"
            }`}
          >
            {p.name.split(" ").slice(0, 2).join(" ")}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 border border-green-100 shadow-sm">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Project</p>
          <p className="font-semibold text-[#1a2e1a]">{project.name}</p>
          <p className="text-xs text-gray-400 mt-0.5">{project.country} · {project.forestType}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-green-100 shadow-sm">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">NDVI Change</p>
          <p className={`text-2xl font-bold ${project.ndviCurrent >= project.ndviBaseline ? "text-green-700" : "text-red-600"}`}>
            {project.ndviCurrent >= project.ndviBaseline ? "+" : ""}
            {(project.ndviCurrent - project.ndviBaseline).toFixed(3)}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">baseline {project.ndviBaseline} → current {project.ndviCurrent}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-green-100 shadow-sm">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Degradation Alerts (12m)</p>
          <p className={`text-2xl font-bold ${alerts.length > 0 ? "text-amber-600" : "text-green-700"}`}>
            {alerts.length}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">threshold: NDVI &lt; {alertThreshold.toFixed(3)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 border border-green-100 shadow-sm mb-6">
        <h2 className="text-sm font-semibold text-[#1a2e1a] mb-4">5-Year NDVI Time Series</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={series} margin={{ left: 0, right: 8, top: 4, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: "#9ca3af" }}
              interval={11}
              tickLine={false}
            />
            <YAxis
              domain={[project.ndviBaseline - 0.12, project.ndviBaseline + 0.14]}
              tick={{ fontSize: 10, fill: "#9ca3af" }}
              tickLine={false}
              axisLine={false}
              tickCount={6}
            />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e5e7eb" }}
              labelStyle={{ fontWeight: 600, color: "#1a2e1a" }}
            />
            <ReferenceLine
              y={project.ndviBaseline}
              stroke="#15803d"
              strokeDasharray="4 2"
              label={{ value: "Baseline", position: "insideTopRight", fontSize: 10, fill: "#15803d" }}
            />
            <ReferenceLine
              y={alertThreshold}
              stroke="#ef4444"
              strokeDasharray="4 2"
              label={{ value: "Alert", position: "insideBottomRight", fontSize: 10, fill: "#ef4444" }}
            />
            <Line
              type="monotone"
              dataKey="ndvi"
              stroke="#15803d"
              strokeWidth={1.5}
              dot={false}
              name="NDVI"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl p-6 border border-green-100 shadow-sm">
        <h2 className="text-sm font-semibold text-[#1a2e1a] mb-4">Last 12 Months</h2>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={recent} margin={{ left: 0, right: 8, top: 4, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#9ca3af" }} tickLine={false} />
            <YAxis
              domain={[project.ndviBaseline - 0.1, project.ndviBaseline + 0.12]}
              tick={{ fontSize: 10, fill: "#9ca3af" }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
            <ReferenceLine y={project.ndviBaseline} stroke="#15803d" strokeDasharray="4 2" />
            <ReferenceLine y={alertThreshold} stroke="#ef4444" strokeDasharray="4 2" />
            <Line type="monotone" dataKey="ndvi" stroke="#22c55e" strokeWidth={2} dot={{ r: 3, fill: "#22c55e" }} name="NDVI" />
          </LineChart>
        </ResponsiveContainer>
        <div className="mt-4 bg-gray-50 rounded-lg p-3 text-xs font-mono text-gray-600">
          <span className="text-green-700 font-semibold"># Sentinel-2 NDVI computation</span>
          {"\n"}NDVI = (B8_NIR - B4_Red) / (B8_NIR + B4_Red){"\n"}
          Cloud mask: SCL band, classes 8-10 excluded{"\n"}
          Spatial resolution: 10m · Revisit: 5 days{"\n"}
          Compositing: 30-day median
        </div>
      </div>
    </div>
  );
}
