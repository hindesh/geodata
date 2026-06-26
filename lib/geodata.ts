export interface ForestProject {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  areHa: number;
  carbonTonnes: number;
  ndviBaseline: number;
  ndviCurrent: number;
  status: "certified" | "in-review" | "monitoring";
  startYear: number;
  forestType: string;
  deforestationRisk: "low" | "medium" | "high";
}

export const forestProjects: ForestProject[] = [
  {
    id: "p001",
    name: "Alto Huallaga Conservation",
    country: "Peru",
    lat: -8.5,
    lng: -76.1,
    areHa: 42800,
    carbonTonnes: 8_560_000,
    ndviBaseline: 0.74,
    ndviCurrent: 0.79,
    status: "certified",
    startYear: 2021,
    forestType: "Tropical Moist Broadleaf",
    deforestationRisk: "high",
  },
  {
    id: "p002",
    name: "Katingan Mentaya Peatland",
    country: "Indonesia",
    lat: -1.8,
    lng: 113.2,
    areHa: 149_800,
    carbonTonnes: 87_400_000,
    ndviBaseline: 0.71,
    ndviCurrent: 0.73,
    status: "certified",
    startYear: 2019,
    forestType: "Tropical Peatland",
    deforestationRisk: "high",
  },
  {
    id: "p003",
    name: "Mpingo Conservation Zone",
    country: "Tanzania",
    lat: -10.2,
    lng: 39.4,
    areHa: 18_200,
    carbonTonnes: 1_820_000,
    ndviBaseline: 0.58,
    ndviCurrent: 0.62,
    status: "certified",
    startYear: 2020,
    forestType: "Miombo Woodland",
    deforestationRisk: "medium",
  },
  {
    id: "p004",
    name: "Madre de Dios Amazon",
    country: "Peru",
    lat: -11.9,
    lng: -71.3,
    areHa: 96_500,
    carbonTonnes: 24_125_000,
    ndviBaseline: 0.81,
    ndviCurrent: 0.78,
    status: "in-review",
    startYear: 2023,
    forestType: "Tropical Moist Broadleaf",
    deforestationRisk: "high",
  },
  {
    id: "p005",
    name: "Boreal Shield Manitoba",
    country: "Canada",
    lat: 53.8,
    lng: -97.2,
    areHa: 210_000,
    carbonTonnes: 31_500_000,
    ndviBaseline: 0.62,
    ndviCurrent: 0.65,
    status: "monitoring",
    startYear: 2022,
    forestType: "Boreal Forest",
    deforestationRisk: "low",
  },
  {
    id: "p006",
    name: "Daintree Rainforest Buffer",
    country: "Australia",
    lat: -16.2,
    lng: 145.4,
    areHa: 11_400,
    carbonTonnes: 2_280_000,
    ndviBaseline: 0.76,
    ndviCurrent: 0.76,
    status: "monitoring",
    startYear: 2022,
    forestType: "Tropical Rainforest",
    deforestationRisk: "low",
  },
  {
    id: "p007",
    name: "Sundarbans Mangrove Reserve",
    country: "Bangladesh",
    lat: 21.9,
    lng: 89.5,
    areHa: 62_000,
    carbonTonnes: 15_500_000,
    ndviBaseline: 0.66,
    ndviCurrent: 0.68,
    status: "in-review",
    startYear: 2023,
    forestType: "Mangrove",
    deforestationRisk: "medium",
  },
  {
    id: "p008",
    name: "Cerrado Restoration Minas",
    country: "Brazil",
    lat: -18.5,
    lng: -44.1,
    areHa: 28_300,
    carbonTonnes: 2_830_000,
    ndviBaseline: 0.49,
    ndviCurrent: 0.54,
    status: "certified",
    startYear: 2020,
    forestType: "Tropical Savanna",
    deforestationRisk: "high",
  },
];

export function generateNDVITimeSeries(baseline: number) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const years = [2021, 2022, 2023, 2024, 2025];
  return years.flatMap((year) =>
    months.map((month, i) => {
      const seasonalDelta = Math.sin(((i - 2) * Math.PI) / 6) * 0.06;
      const trend = (year - 2021) * 0.008;
      const noise = (Math.random() - 0.5) * 0.02;
      return {
        date: `${month} ${year}`,
        ndvi: parseFloat((baseline + seasonalDelta + trend + noise).toFixed(3)),
        year,
      };
    })
  );
}

export function carbonByForestType() {
  return [
    { type: "Tropical Moist", tCO2eHa: 220, color: "#15803d" },
    { type: "Peatland", tCO2eHa: 580, color: "#166534" },
    { type: "Mangrove", tCO2eHa: 250, color: "#4ade80" },
    { type: "Boreal", tCO2eHa: 150, color: "#86efac" },
    { type: "Miombo", tCO2eHa: 100, color: "#bbf7d0" },
    { type: "Savanna", tCO2eHa: 80, color: "#d1fae5" },
  ];
}

export const pipelineRuns = [
  {
    id: "run-2025-06-24",
    project: "Katingan Mentaya Peatland",
    started: "2025-06-24 08:00 UTC",
    duration: "42m 18s",
    status: "success",
    steps: [
      { name: "sentinel2_download", status: "success", duration: "8m 02s" },
      { name: "cloud_masking", status: "success", duration: "3m 14s" },
      { name: "ndvi_calculation", status: "success", duration: "5m 30s" },
      { name: "deforestation_alert", status: "success", duration: "12m 41s" },
      { name: "carbon_estimation", status: "success", duration: "7m 22s" },
      { name: "report_generation", status: "success", duration: "5m 29s" },
    ],
  },
  {
    id: "run-2025-06-24-b",
    project: "Alto Huallaga Conservation",
    started: "2025-06-24 09:15 UTC",
    duration: "31m 05s",
    status: "success",
    steps: [
      { name: "sentinel2_download", status: "success", duration: "6m 48s" },
      { name: "cloud_masking", status: "success", duration: "2m 55s" },
      { name: "ndvi_calculation", status: "success", duration: "4m 12s" },
      { name: "deforestation_alert", status: "success", duration: "10m 20s" },
      { name: "carbon_estimation", status: "success", duration: "5m 10s" },
      { name: "report_generation", status: "success", duration: "1m 40s" },
    ],
  },
  {
    id: "run-2025-06-23",
    project: "Madre de Dios Amazon",
    started: "2025-06-23 14:30 UTC",
    duration: "—",
    status: "failed",
    steps: [
      { name: "sentinel2_download", status: "success", duration: "9m 01s" },
      { name: "cloud_masking", status: "success", duration: "3m 33s" },
      { name: "ndvi_calculation", status: "failed", duration: "1m 02s" },
      { name: "deforestation_alert", status: "skipped", duration: "—" },
      { name: "carbon_estimation", status: "skipped", duration: "—" },
      { name: "report_generation", status: "skipped", duration: "—" },
    ],
  },
  {
    id: "run-2025-06-25",
    project: "Sundarbans Mangrove Reserve",
    started: "2025-06-25 06:00 UTC",
    duration: "running…",
    status: "running",
    steps: [
      { name: "sentinel2_download", status: "success", duration: "7m 44s" },
      { name: "cloud_masking", status: "success", duration: "2m 50s" },
      { name: "ndvi_calculation", status: "running", duration: "running…" },
      { name: "deforestation_alert", status: "pending", duration: "—" },
      { name: "carbon_estimation", status: "pending", duration: "—" },
      { name: "report_generation", status: "pending", duration: "—" },
    ],
  },
];
