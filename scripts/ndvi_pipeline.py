"""
Sentinel-2 NDVI computation pipeline for forest carbon certification.

Input:  Sentinel-2 L2A tiles (bands B04, B08, SCL) from Copernicus Open Access Hub
Output: Cloud-masked NDVI GeoTIFF, monthly composites, and degradation alerts GeoJSON

Dependencies: rasterio, numpy, geopandas, shapely
"""

from __future__ import annotations

import json
import logging
from dataclasses import dataclass
from pathlib import Path

import geopandas as gpd
import numpy as np
import rasterio
from rasterio.features import shapes
from rasterio.mask import mask as rio_mask
from rasterio.warp import Resampling, reproject
from shapely.geometry import mapping, shape

log = logging.getLogger(__name__)

# SCL classes to exclude (cloud shadow, cloud medium/high probability, thin cirrus, snow)
CLOUD_CLASSES = {3, 8, 9, 10, 11}

NDVI_ALERT_THRESHOLD = -0.05  # degradation relative to rolling baseline


@dataclass
class NDVIResult:
    ndvi: np.ndarray
    transform: rasterio.Affine
    crs: rasterio.CRS
    valid_pixels: int
    cloud_pct: float


def load_band(path: Path) -> tuple[np.ndarray, rasterio.DatasetReader]:
    with rasterio.open(path) as src:
        return src.read(1).astype(np.float32), src


def compute_ndvi(b04_path: Path, b08_path: Path, scl_path: Path) -> NDVIResult:
    """Compute cloud-masked NDVI from Sentinel-2 L2A bands."""
    b04, src04 = load_band(b04_path)
    b08, _ = load_band(b08_path)
    scl, _ = load_band(scl_path)

    cloud_mask = np.isin(scl, list(CLOUD_CLASSES))
    cloud_pct = cloud_mask.mean() * 100
    log.info("Cloud coverage: %.1f%%", cloud_pct)

    with np.errstate(divide="ignore", invalid="ignore"):
        ndvi = np.where(
            cloud_mask | (b04 + b08 == 0),
            np.nan,
            (b08 - b04) / (b08 + b04),
        )

    valid_pixels = int(np.isfinite(ndvi).sum())
    return NDVIResult(
        ndvi=ndvi,
        transform=src04.transform,
        crs=src04.crs,
        valid_pixels=valid_pixels,
        cloud_pct=cloud_pct,
    )


def median_composite(ndvi_stack: list[np.ndarray]) -> np.ndarray:
    """Pixel-wise median composite over a stack of NDVI arrays (ignores NaN)."""
    stack = np.stack(ndvi_stack, axis=0)
    return np.nanmedian(stack, axis=0)


def detect_deforestation_alerts(
    current_ndvi: np.ndarray,
    baseline_ndvi: np.ndarray,
    transform: rasterio.Affine,
    crs: rasterio.CRS,
    min_area_m2: float = 10_000,
) -> gpd.GeoDataFrame:
    """
    Flag pixels where NDVI dropped below threshold relative to rolling baseline.
    Vectorise contiguous alert patches and filter by minimum area.
    """
    alert_mask = (current_ndvi - baseline_ndvi) < NDVI_ALERT_THRESHOLD
    alert_mask = alert_mask.astype(np.uint8)

    geoms = [
        (shape(geom), val)
        for geom, val in shapes(alert_mask, transform=transform)
        if val == 1
    ]

    if not geoms:
        return gpd.GeoDataFrame(columns=["geometry", "area_m2", "ndvi_delta"], crs=crs)

    gdf = gpd.GeoDataFrame(
        {"geometry": [g for g, _ in geoms]},
        crs=crs,
    ).to_crs("EPSG:3857")

    gdf["area_m2"] = gdf.geometry.area
    gdf = gdf[gdf["area_m2"] >= min_area_m2].copy()
    gdf["ndvi_delta"] = NDVI_ALERT_THRESHOLD  # conservative estimate per patch
    return gdf.to_crs(crs)


def save_ndvi_geotiff(result: NDVIResult, output_path: Path) -> None:
    """Write NDVI array to GeoTIFF (Float32, LZW compressed)."""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with rasterio.open(
        output_path,
        "w",
        driver="GTiff",
        height=result.ndvi.shape[0],
        width=result.ndvi.shape[1],
        count=1,
        dtype="float32",
        crs=result.crs,
        transform=result.transform,
        compress="lzw",
        nodata=np.nan,
    ) as dst:
        dst.write(result.ndvi, 1)
    log.info("Saved NDVI → %s (%d valid px)", output_path, result.valid_pixels)


def clip_to_project_boundary(
    ndvi_path: Path, boundary: gpd.GeoDataFrame, output_path: Path
) -> None:
    """Clip NDVI raster to project polygon boundary."""
    boundary_wgs84 = boundary.to_crs("EPSG:4326")
    geoms = [mapping(geom) for geom in boundary_wgs84.geometry]
    with rasterio.open(ndvi_path) as src:
        out_image, out_transform = rio_mask(src, geoms, crop=True)
        out_meta = src.meta.copy()
    out_meta.update({"height": out_image.shape[1], "width": out_image.shape[2], "transform": out_transform})
    with rasterio.open(output_path, "w", **out_meta) as dst:
        dst.write(out_image)


if __name__ == "__main__":
    import argparse

    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    parser = argparse.ArgumentParser(description="Compute NDVI from Sentinel-2 L2A tiles")
    parser.add_argument("--b04", required=True, type=Path)
    parser.add_argument("--b08", required=True, type=Path)
    parser.add_argument("--scl", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()

    result = compute_ndvi(args.b04, args.b08, args.scl)
    log.info("Cloud coverage: %.1f%% | Valid pixels: %d", result.cloud_pct, result.valid_pixels)
    if result.cloud_pct > 20:
        log.warning("Cloud coverage exceeds 20%% — scene may be unusable")
    save_ndvi_geotiff(result, args.output)
