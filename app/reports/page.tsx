"use client";
import { useState } from "react";
import { forestProjects } from "@/lib/geodata";
import { CheckCircle2, Download, FileText, AlertTriangle } from "lucide-react";

const certFields = [
  { label: "Standard", value: "Equitable Earth Certification v2.1" },
  { label: "Verification body", value: "Bureau Veritas Environment" },
  { label: "Vintage year", value: "2024" },
  { label: "Monitoring period", value: "Jan 2024 – Dec 2024" },
  { label: "Satellite data", value: "Sentinel-2 L2A, Landsat-9 OLI" },
  { label: "Spatial resolution", value: "10m (NDVI), 30m (biomass)" },
  { label: "Additionality", value: "Confirmed via counterfactual leakage belt" },
  { label: "Permanence buffer", value: "20% risk-buffered to pooled reserve" },
];

export default function ReportsPage() {
  const [selected, setSelected] = useState("p001");
  const project = forestProjects.find((p) => p.id === selected)!;
  const ndviDelta = (project.ndviCurrent - project.ndviBaseline).toFixed(3);
  const ndviPos = project.ndviCurrent >= project.ndviBaseline;
  const carbonMt = (project.carbonTonnes / 1_000_000).toFixed(2);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1a2e1a]">Certification Reports</h1>
        <p className="text-gray-500 text-sm mt-1">
          Standardised certification outputs for nature-based carbon projects
        </p>
      </div>

      <div className="flex gap-3 mb-6 flex-wrap">
        {forestProjects
          .filter((p) => p.status === "certified" || p.status === "in-review")
          .map((p) => (
            <button
              key={p.id}
              onClick={() => setSelected(p.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                selected === p.id
                  ? "bg-green-700 text-white border-green-700"
                  : "bg-white text-gray-600 border-gray-200 hover:border-green-400"
              }`}
            >
              {p.name.split(" ").slice(0, 2).join(" ")}
            </button>
          ))}
      </div>

      <div className="bg-white rounded-xl border border-green-100 shadow-sm overflow-hidden">
        <div className="bg-[#1a2e1a] text-white px-6 py-5 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 text-green-400" />
              <span className="text-xs font-medium text-green-300 uppercase tracking-wider">
                Certification Report
              </span>
            </div>
            <h2 className="text-xl font-bold">{project.name}</h2>
            <p className="text-green-300 text-sm mt-0.5">
              {project.country} · {project.forestType} · Est. {project.startYear}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                project.status === "certified"
                  ? "bg-green-600 text-white"
                  : "bg-amber-500 text-white"
              }`}
            >
              {project.status === "certified" ? "CERTIFIED" : "IN REVIEW"}
            </span>
            <button className="flex items-center gap-1.5 text-xs text-green-300 hover:text-white border border-green-600 hover:border-white rounded-lg px-3 py-1.5 transition-colors">
              <Download className="w-3 h-3" />
              Export PDF
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: "Monitored Area", value: `${project.areHa.toLocaleString()} ha` },
              { label: "Carbon Stock", value: `${carbonMt}M tCO₂e` },
              { label: "NDVI Change", value: `${ndviPos ? "+" : ""}${ndviDelta}`, color: ndviPos ? "text-green-700" : "text-red-600" },
              { label: "Defor. Risk", value: project.deforestationRisk.toUpperCase() },
            ].map((s) => (
              <div key={s.label} className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-400 mb-1">{s.label}</p>
                <p className={`text-lg font-bold ${s.color ?? "text-[#1a2e1a]"}`}>{s.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="text-sm font-semibold text-[#1a2e1a] mb-3">Certification Parameters</h3>
              <table className="w-full text-xs">
                <tbody>
                  {certFields.map((f) => (
                    <tr key={f.label} className="border-b border-gray-50">
                      <td className="py-2 pr-4 text-gray-500 w-40">{f.label}</td>
                      <td className="py-2 font-medium text-[#1a2e1a]">{f.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#1a2e1a] mb-3">Quality Checks</h3>
              <div className="space-y-2">
                {[
                  { label: "Cloud coverage < 20%", passed: true },
                  { label: "NDVI within expected seasonal range", passed: true },
                  { label: "No geometric distortion (RMSE < 1px)", passed: true },
                  { label: "Temporal coverage ≥ 10 scenes", passed: true },
                  { label: "Area consistency with reference boundary", passed: true },
                  { label: "Carbon uncertainty < 15%", passed: project.deforestationRisk !== "high" },
                  { label: "No significant leakage detected", passed: project.status === "certified" },
                ].map((c) => (
                  <div key={c.label} className="flex items-center gap-2">
                    {c.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                    )}
                    <span className={`text-xs ${c.passed ? "text-gray-700" : "text-amber-700"}`}>
                      {c.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 bg-gray-50 rounded-lg p-4 text-xs font-mono text-gray-600 leading-relaxed">
                <span className="text-green-700"># Output files generated</span>{"\n"}
                ndvi_2024_median.tif (10m GeoTIFF){"\n"}
                defor_alerts_2024.geojson{"\n"}
                biomass_agb_2024.tif (30m){"\n"}
                carbon_uncertainty_bounds.csv{"\n"}
                certification_report_2024.pdf
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4 flex items-center justify-between text-xs text-gray-400">
            <span>Report ID: {project.id.toUpperCase()}-2024-CERT-001</span>
            <span>Generated by GeoCarbon Monitor · {new Date().toLocaleDateString("en-GB")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
