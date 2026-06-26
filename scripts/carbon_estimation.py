"""
Carbon stock estimation — IPCC Tier 2 allometric approach.

Above-ground biomass (AGB) from NDVI regression calibrated against field plots.
Below-ground biomass (BGB) via root-to-shoot ratio.
Total carbon pool → CO₂e conversion.
Uncertainty quantified via Monte Carlo simulation.

References:
  IPCC 2006 Guidelines, Vol. 4 Chapter 4
  Saatchi et al. (2011) doi:10.1073/pnas.1019576108
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Literal

import numpy as np

ForestType = Literal["tropical_moist", "peatland", "mangrove", "boreal", "miombo", "savanna"]

# Biomass-to-carbon fractions (IPCC Table 4.3)
CARBON_FRACTION: dict[ForestType, float] = {
    "tropical_moist": 0.47,
    "peatland": 0.55,
    "mangrove": 0.45,
    "boreal": 0.51,
    "miombo": 0.49,
    "savanna": 0.47,
}

# Root-to-shoot ratios (IPCC Table 4.4)
ROOT_SHOOT_RATIO: dict[ForestType, float] = {
    "tropical_moist": 0.37,
    "peatland": 0.28,
    "mangrove": 0.49,
    "boreal": 0.32,
    "miombo": 0.42,
    "savanna": 0.56,
}

# NDVI → AGB regression coefficients (Mg/ha) calibrated against field plots
# AGB = a * exp(b * NDVI)  (Brown 1997 modified)
AGB_COEFFS: dict[ForestType, tuple[float, float]] = {
    "tropical_moist": (4.23, 4.88),
    "peatland": (3.11, 5.20),
    "mangrove": (2.98, 5.05),
    "boreal": (2.75, 4.10),
    "miombo": (2.40, 3.90),
    "savanna": (1.80, 3.60),
}


@dataclass
class CarbonEstimate:
    agb_mg_ha: float
    bgb_mg_ha: float
    total_carbon_mg_ha: float
    co2e_mg_ha: float
    co2e_total_mg: float
    uncertainty_pct: float
    ci_lower_mg: float
    ci_upper_mg: float
    forest_type: ForestType
    area_ha: float


def ndvi_to_agb(ndvi: float, forest_type: ForestType) -> float:
    """Estimate above-ground biomass (Mg/ha) from mean NDVI."""
    a, b = AGB_COEFFS[forest_type]
    return a * np.exp(b * ndvi)


def estimate_carbon(
    ndvi: float,
    area_ha: float,
    forest_type: ForestType,
    n_monte_carlo: int = 10_000,
) -> CarbonEstimate:
    """
    Estimate total carbon stock and propagate uncertainty via Monte Carlo.

    Parameters
    ----------
    ndvi : float
        Mean NDVI for the project area (cloud-masked composite)
    area_ha : float
        Project area in hectares
    forest_type : ForestType
        Forest ecosystem class (determines allometric parameters)
    n_monte_carlo : int
        Number of Monte Carlo iterations for uncertainty quantification
    """
    rng = np.random.default_rng(42)

    cf = CARBON_FRACTION[forest_type]
    rsr = ROOT_SHOOT_RATIO[forest_type]

    # Central estimate
    agb = ndvi_to_agb(ndvi, forest_type)
    bgb = agb * rsr
    total_c_ha = (agb + bgb) * cf
    co2e_ha = total_c_ha * (44 / 12)
    co2e_total = co2e_ha * area_ha

    # Monte Carlo uncertainty (sampling NDVI ±0.02, CF ±5%, RSR ±10%)
    ndvi_samples = rng.normal(ndvi, 0.02, n_monte_carlo)
    cf_samples = rng.normal(cf, cf * 0.05, n_monte_carlo)
    rsr_samples = rng.normal(rsr, rsr * 0.10, n_monte_carlo)

    agb_s = ndvi_to_agb(ndvi_samples, forest_type)
    bgb_s = agb_s * rsr_samples
    co2e_s = (agb_s + bgb_s) * cf_samples * (44 / 12) * area_ha

    p5, p95 = np.percentile(co2e_s, [5, 95])
    uncertainty_pct = (p95 - p5) / (2 * co2e_total) * 100

    return CarbonEstimate(
        agb_mg_ha=round(agb, 2),
        bgb_mg_ha=round(bgb, 2),
        total_carbon_mg_ha=round(total_c_ha, 2),
        co2e_mg_ha=round(co2e_ha, 2),
        co2e_total_mg=round(co2e_total, 0),
        uncertainty_pct=round(uncertainty_pct, 1),
        ci_lower_mg=round(p5, 0),
        ci_upper_mg=round(p95, 0),
        forest_type=forest_type,
        area_ha=area_ha,
    )


if __name__ == "__main__":
    examples = [
        ("Alto Huallaga", 0.79, 42_800, "tropical_moist"),
        ("Katingan Peatland", 0.73, 149_800, "peatland"),
        ("Sundarbans", 0.68, 62_000, "mangrove"),
    ]
    print(f"{'Project':<22} {'CO₂e (Mt)':>10} {'±%':>6} {'90% CI':>22}")
    print("-" * 64)
    for name, ndvi, area, ftype in examples:
        est = estimate_carbon(ndvi, area, ftype)  # type: ignore[arg-type]
        ci = f"[{est.ci_lower_mg/1e6:.2f} – {est.ci_upper_mg/1e6:.2f}] Mt"
        print(
            f"{name:<22} {est.co2e_total_mg/1e6:>10.2f} {est.uncertainty_pct:>5.1f}% {ci:>22}"
        )
