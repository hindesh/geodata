"use client";
import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts";
import { forestProjects, carbonByForestType } from "@/lib/geodata";

export default function CarbonPage() {
  const [selectedType, setSelectedType] = useState("Peatland");

  const byTypeData = carbonByForestType();
  const selected = byTypeData.find((d) => d.type === selectedType) ?? byTypeData[0];

  const projectsData = forestProjects.map((p) => ({
    name: p.name.split(" ").slice(0, 2).join(" "),
    carbon: Math.round(p.carbonTonnes / 1000),
    area: Math.round(p.areHa / 1000),
    density: Math.round(p.carbonTonnes / p.areHa),
  }));

  const totalCarbon = forestProjects.reduce((s, p) => s + p.carbonTonnes, 0);
  const avgDensity = Math.round(
    forestProjects.reduce((s, p) => s + p.carbonTonnes / p.areHa, 0) / forestProjects.length
  );

  const radarData = [
    { metric: "NDVI", value: 72 },
    { metric: "Area", value: 85 },
    { metric: "Carbon density", value: 68 },
    { metric: "Low defor. risk", value: 45 },
    { metric: "Data quality", value: 90 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1a2e1a]">Carbon Stock Model</h1>
        <p className="text-gray-500 text-sm mt-1">
          Above-ground biomass estimation via allometric equations · IPCC Tier 2 methodology
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Carbon", value: `${(totalCarbon / 1e9).toFixed(2)}Gt`, sub: "CO₂ equivalent" },
          { label: "Avg Density", value: `${avgDensity}`, sub: "tCO₂e / ha" },
          { label: "Projects", value: `${forestProjects.length}`, sub: "monitored" },
          { label: "Forest Types", value: "6", sub: "ecosystem classes" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-4 border border-green-100 shadow-sm">
            <p className="text-xl font-bold text-[#1a2e1a]">{s.value}</p>
            <p className="text-sm font-medium text-[#1a2e1a]/70">{s.label}</p>
            <p className="text-xs text-gray-400">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="bg-white rounded-xl p-6 border border-green-100 shadow-sm">
          <h2 className="text-sm font-semibold text-[#1a2e1a] mb-4">Carbon by Project (×1000 tCO₂e)</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={projectsData} layout="vertical" margin={{ left: 100, right: 20, top: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize: 10, fill: "#9ca3af" }} tickLine={false} axisLine={false} />
              <YAxis
                dataKey="name"
                type="category"
                tick={{ fontSize: 10, fill: "#374151" }}
                tickLine={false}
                axisLine={false}
                width={95}
              />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
                formatter={(v) => [`${v}k tCO₂e`, "Carbon"]}
              />
              <Bar dataKey="carbon" radius={4} name="Carbon (ktCO₂e)">
                {projectsData.map((_, i) => (
                  <Cell key={i} fill={i % 2 === 0 ? "#15803d" : "#4ade80"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-6 border border-green-100 shadow-sm">
          <h2 className="text-sm font-semibold text-[#1a2e1a] mb-4">Carbon Density by Forest Type (tCO₂e/ha)</h2>
          <div className="flex gap-2 mb-4 flex-wrap">
            {byTypeData.map((d) => (
              <button
                key={d.type}
                onClick={() => setSelectedType(d.type)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  selectedType === d.type
                    ? "bg-green-700 text-white border-green-700"
                    : "bg-white text-gray-600 border-gray-200 hover:border-green-400"
                }`}
              >
                {d.type}
              </button>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={byTypeData} margin={{ left: 0, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="type" tick={{ fontSize: 9, fill: "#9ca3af" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Bar dataKey="tCO2eHa" radius={4} name="tCO₂e/ha">
                {byTypeData.map((d, i) => (
                  <Cell key={i} fill={d.type === selectedType ? "#15803d" : "#bbf7d0"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 p-3 bg-green-50 rounded-lg text-xs text-green-800">
            <strong>{selected.type}</strong> — {selected.tCO2eHa} tCO₂e/ha average density
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="bg-white rounded-xl p-6 border border-green-100 shadow-sm">
          <h2 className="text-sm font-semibold text-[#1a2e1a] mb-1">Portfolio Quality Score</h2>
          <p className="text-xs text-gray-500 mb-4">Multi-dimensional assessment across key certification metrics</p>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
              <PolarGrid stroke="#e5e7eb" />
              <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: "#374151" }} />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tick={{ fontSize: 9, fill: "#9ca3af" }}
                tickCount={4}
              />
              <Radar
                name="Score"
                dataKey="value"
                stroke="#15803d"
                fill="#15803d"
                fillOpacity={0.25}
                strokeWidth={2}
              />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
                formatter={(v) => [`${v}/100`, "Score"]}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-6 border border-green-100 shadow-sm">
          <h2 className="text-sm font-semibold text-[#1a2e1a] mb-4">Carbon Density by Project (tCO₂e/ha)</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={projectsData} margin={{ left: 0, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 9, fill: "#9ca3af" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
                formatter={(v) => [`${v} tCO₂e/ha`, "Density"]}
              />
              <Bar dataKey="density" radius={4} name="Density (tCO₂e/ha)">
                {projectsData.map((_, i) => (
                  <Cell key={i} fill={i % 2 === 0 ? "#166534" : "#4ade80"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 border border-green-100 shadow-sm">
        <h2 className="text-sm font-semibold text-[#1a2e1a] mb-1">Methodology</h2>
        <p className="text-xs text-gray-500 mb-4">Carbon estimation pipeline — IPCC Tier 2 allometric approach</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {[
            {
              step: "1. Biomass Estimation",
              desc: "Above-ground biomass from Sentinel-2 NDVI + Landsat band ratios calibrated against field plots. AGB (Mg/ha) = f(NDVI, BA, H).",
            },
            {
              step: "2. Carbon Conversion",
              desc: "Apply IPCC biomass-to-carbon fraction (CF = 0.47 for tropical, 0.51 for boreal). Total carbon pool = AGB × CF + BGB × 0.25.",
            },
            {
              step: "3. CO₂ Equivalence",
              desc: "Convert C to CO₂e using molecular weight ratio (44/12). Uncertainty quantified via Monte Carlo simulation (n=10,000 runs).",
            },
          ].map((m) => (
            <div key={m.step} className="bg-gray-50 rounded-lg p-3">
              <p className="font-semibold text-[#1a2e1a] mb-1">{m.step}</p>
              <p className="text-gray-500 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
