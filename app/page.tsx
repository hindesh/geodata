import { forestProjects } from "@/lib/geodata";
import { Leaf, CheckCircle2, Clock, TrendingUp, Globe } from "lucide-react";
import Link from "next/link";

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  color,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-green-100 flex items-start gap-4">
      <div className={`p-2.5 rounded-lg ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-[#1a2e1a]">{value}</p>
        <p className="text-sm font-medium text-[#1a2e1a]/80">{label}</p>
        <p className="text-xs text-gray-500 mt-0.5">{sub}</p>
      </div>
    </div>
  );
}

const statusMeta = {
  certified: { label: "Certified", color: "bg-green-100 text-green-800", icon: CheckCircle2 },
  "in-review": { label: "In Review", color: "bg-yellow-100 text-yellow-800", icon: Clock },
  monitoring: { label: "Monitoring", color: "bg-blue-100 text-blue-800", icon: TrendingUp },
};

const riskColor: Record<string, string> = {
  low: "text-green-600",
  medium: "text-yellow-600",
  high: "text-red-600",
};

export default function Dashboard() {
  const totalArea = forestProjects.reduce((s, p) => s + p.areHa, 0);
  const totalCarbon = forestProjects.reduce((s, p) => s + p.carbonTonnes, 0);
  const certified = forestProjects.filter((p) => p.status === "certified").length;
  const ndviImproved = forestProjects.filter((p) => p.ndviCurrent > p.ndviBaseline).length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#1a2e1a]">Forest Carbon Monitor</h1>
        <p className="text-gray-500 mt-1 text-sm">
          Satellite-based certification analytics for nature-based carbon projects ·{" "}
          {forestProjects.length} active projects
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Protected Area"
          value={`${(totalArea / 1000).toFixed(0)}k ha`}
          sub="across 8 countries"
          icon={Globe}
          color="bg-green-700"
        />
        <StatCard
          label="Carbon Stocks"
          value={`${(totalCarbon / 1_000_000).toFixed(1)}M`}
          sub="tCO₂e sequestered"
          icon={Leaf}
          color="bg-emerald-600"
        />
        <StatCard
          label="Certified Projects"
          value={`${certified}/${forestProjects.length}`}
          sub="active certifications"
          icon={CheckCircle2}
          color="bg-teal-600"
        />
        <StatCard
          label="NDVI Improving"
          value={`${ndviImproved}/${forestProjects.length}`}
          sub="vegetation health trend"
          icon={TrendingUp}
          color="bg-lime-600"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-green-100 overflow-hidden mb-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-[#1a2e1a]">Project Portfolio</h2>
          <Link
            href="/map"
            className="text-xs text-green-700 hover:text-green-900 font-medium"
          >
            View on map →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {[
                  "Project",
                  "Country",
                  "Area (ha)",
                  "Carbon (tCO₂e)",
                  "NDVI Δ",
                  "Risk",
                  "Status",
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {forestProjects.map((p) => {
                const s = statusMeta[p.status];
                const ndviDelta = (p.ndviCurrent - p.ndviBaseline).toFixed(3);
                const ndviPositive = p.ndviCurrent >= p.ndviBaseline;
                return (
                  <tr
                    key={p.id}
                    className="hover:bg-green-50/50 transition-colors"
                  >
                    <td className="px-5 py-3.5 font-medium text-[#1a2e1a]">
                      <div>{p.name}</div>
                      <div className="text-xs text-gray-400 font-normal">
                        {p.forestType}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">{p.country}</td>
                    <td className="px-5 py-3.5 text-gray-700">
                      {p.areHa.toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 text-gray-700">
                      {(p.carbonTonnes / 1000).toFixed(0)}k
                    </td>
                    <td
                      className={`px-5 py-3.5 font-medium ${
                        ndviPositive ? "text-green-700" : "text-red-600"
                      }`}
                    >
                      {ndviPositive ? "+" : ""}
                      {ndviDelta}
                    </td>
                    <td
                      className={`px-5 py-3.5 font-medium capitalize ${
                        riskColor[p.deforestationRisk]
                      }`}
                    >
                      {p.deforestationRisk}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${s.color}`}
                      >
                        <s.icon className="w-3 h-3" />
                        {s.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            href: "/map",
            title: "Forest Map",
            desc: "Interactive satellite basemap with project boundaries, forest cover, and deforestation alerts.",
            icon: "🗺️",
          },
          {
            href: "/analysis",
            title: "NDVI Analysis",
            desc: "Time-series vegetation index analysis from Sentinel-2 imagery with seasonal decomposition.",
            icon: "📡",
          },
          {
            href: "/pipeline",
            title: "Processing Pipeline",
            desc: "Geospatial workflow orchestration — Sentinel-2 download → cloud masking → analysis → report.",
            icon: "⚙️",
          },
        ].map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="bg-white rounded-xl p-5 shadow-sm border border-green-100 hover:border-green-300 hover:shadow-md transition-all group"
          >
            <div className="text-2xl mb-3">{card.icon}</div>
            <h3 className="font-semibold text-[#1a2e1a] group-hover:text-green-800 mb-1">
              {card.title}
            </h3>
            <p className="text-sm text-gray-500">{card.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
