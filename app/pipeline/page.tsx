"use client";
import { useState } from "react";
import { pipelineRuns } from "@/lib/geodata";
import { CheckCircle2, XCircle, Clock, Loader2, Circle, ChevronRight } from "lucide-react";

const stepStatusIcon: Record<string, React.ElementType> = {
  success: CheckCircle2,
  failed: XCircle,
  running: Loader2,
  skipped: Circle,
  pending: Circle,
};

const stepStatusColor: Record<string, string> = {
  success: "text-green-600",
  failed: "text-red-500",
  running: "text-blue-500 animate-spin",
  skipped: "text-gray-300",
  pending: "text-gray-300",
};

const runStatusBadge: Record<string, string> = {
  success: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-700",
  running: "bg-blue-100 text-blue-700",
};

export default function PipelinePage() {
  const [selectedRun, setSelectedRun] = useState(pipelineRuns[3].id);
  const run = pipelineRuns.find((r) => r.id === selectedRun)!;

  const stepNames: Record<string, { label: string; desc: string }> = {
    sentinel2_download: {
      label: "Sentinel-2 Download",
      desc: "Fetch L2A tiles from Copernicus Open Access Hub via boto3 / AWS S3 mirror",
    },
    cloud_masking: {
      label: "Cloud Masking",
      desc: "Apply Scene Classification Layer (SCL), mask classes 8–10. Rasterio + NumPy",
    },
    ndvi_calculation: {
      label: "NDVI Calculation",
      desc: "NDVI = (B8 − B4) / (B8 + B4) · 30-day median composite · GDAL warping",
    },
    deforestation_alert: {
      label: "Deforestation Alert",
      desc: "Compare current NDVI to 12-month rolling baseline. Flag Δ < −0.05. GeoPandas vectorise",
    },
    carbon_estimation: {
      label: "Carbon Estimation",
      desc: "Allometric model: AGB → C → CO₂e. IPCC Tier 2. Monte Carlo uncertainty (n=10k)",
    },
    report_generation: {
      label: "Report Generation",
      desc: "Generate GeoTIFF outputs, certification summary JSON, and PDF via Jinja2 + WeasyPrint",
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1a2e1a]">Processing Pipeline</h1>
        <p className="text-gray-500 text-sm mt-1">
          Geospatial workflow orchestration — Sentinel-2 → cloud mask → NDVI → deforestation alert → carbon → report
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Pipeline Runs</p>
          {pipelineRuns.map((r) => (
            <button
              key={r.id}
              onClick={() => setSelectedRun(r.id)}
              className={`w-full text-left rounded-xl p-4 border transition-all ${
                selectedRun === r.id
                  ? "border-green-400 bg-green-50 shadow-sm"
                  : "bg-white border-gray-100 hover:border-green-200"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-gray-600 truncate">{r.project.split(" ").slice(0, 2).join(" ")}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${runStatusBadge[r.status]}`}>
                  {r.status}
                </span>
              </div>
              <p className="text-xs text-gray-400">{r.started}</p>
              <p className="text-xs text-gray-500 mt-1 font-medium">{r.duration}</p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-2 space-y-3">
          <div className="bg-white rounded-xl p-5 border border-green-100 shadow-sm">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="font-semibold text-[#1a2e1a]">{run.project}</h2>
                <p className="text-xs text-gray-400 mt-0.5">{run.started}</p>
              </div>
              <div className="text-right">
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${runStatusBadge[run.status]}`}>
                  {run.status}
                </span>
                <p className="text-xs text-gray-400 mt-1">{run.duration}</p>
              </div>
            </div>

            <div className="flex items-center gap-1 mb-6 flex-wrap">
              {run.steps.map((step, i) => {
                const Icon = stepStatusIcon[step.status] ?? Circle;
                return (
                  <div key={step.name} className="flex items-center gap-1">
                    <div className="flex flex-col items-center">
                      <Icon className={`w-5 h-5 ${stepStatusColor[step.status]}`} />
                    </div>
                    {i < run.steps.length - 1 && (
                      <ChevronRight className="w-3 h-3 text-gray-300" />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="space-y-2">
              {run.steps.map((step) => {
                const Icon = stepStatusIcon[step.status] ?? Circle;
                const meta = stepNames[step.name];
                return (
                  <div
                    key={step.name}
                    className={`flex items-start gap-3 p-3 rounded-lg ${
                      step.status === "running"
                        ? "bg-blue-50 border border-blue-100"
                        : step.status === "failed"
                        ? "bg-red-50 border border-red-100"
                        : step.status === "success"
                        ? "bg-green-50/50"
                        : "bg-gray-50"
                    }`}
                  >
                    <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${stepStatusColor[step.status]}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-[#1a2e1a]">{meta?.label ?? step.name}</p>
                        <span className="text-xs text-gray-400 font-mono ml-2 flex-shrink-0">{step.duration}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{meta?.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-green-100 shadow-sm">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Pipeline Definition (Prefect)
            </p>
            <pre className="text-xs font-mono text-gray-700 bg-gray-50 rounded-lg p-4 overflow-x-auto leading-relaxed">
{`@flow(name="sentinel2-certification-pipeline")
def run_certification(project_id: str, date: str):
    tiles = download_sentinel2(project_id, date)
    masked = cloud_mask(tiles)
    ndvi = calculate_ndvi(masked)
    alerts = detect_deforestation(ndvi, project_id)
    carbon = estimate_carbon(ndvi, project_id)
    report = generate_report(
        project_id, ndvi, alerts, carbon
    )
    return report

@task(retries=2, retry_delay_seconds=60)
def download_sentinel2(project_id, date):
    bbox = get_project_bbox(project_id)
    return fetch_s2_l2a(bbox, date, bands=["B04","B08","SCL"])

@task
def calculate_ndvi(tiles):
    b8 = tiles["B08"].astype(float)
    b4 = tiles["B04"].astype(float)
    return (b8 - b4) / (b8 + b4)`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
