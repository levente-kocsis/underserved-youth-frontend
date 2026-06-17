#!/usr/bin/env bash
# Converts data/lau_results.shp into a single PMTiles archive that the frontend
# serves as a static file and reads directly in the browser (no tile server needed).
#
# Pipeline: shapefile -> GeoJSON (reprojected to EPSG:4326) -> mbtiles (tippecanoe) -> pmtiles
#
# Requires: ogr2ogr (gdal-bin), tippecanoe, and the Python `pmtiles` package
# (this script will pip-install the last one into a venv if missing).
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC_SHP="${1:-$ROOT_DIR/data/lau_results.shp}"
OUT_DIR="$ROOT_DIR/data/tiles"
GEOJSON="$OUT_DIR/lau_results.geojson"
MBTILES="$OUT_DIR/lau_results.mbtiles"
PMTILES="$OUT_DIR/lau_results.pmtiles"
LAYER_NAME="lau_results"

command -v ogr2ogr >/dev/null || { echo "ogr2ogr not found (install gdal-bin)" >&2; exit 1; }
command -v tippecanoe >/dev/null || { echo "tippecanoe not found (https://github.com/felt/tippecanoe)" >&2; exit 1; }
[ -f "$SRC_SHP" ] || { echo "Shapefile not found: $SRC_SHP" >&2; exit 1; }

PYTHON="python3"
if [ -x "$ROOT_DIR/.venv/bin/python3" ]; then
  PYTHON="$ROOT_DIR/.venv/bin/python3"
fi
"$PYTHON" -c "import pmtiles" 2>/dev/null || "$PYTHON" -m pip install --quiet pmtiles
PMTILES_CONVERT="$(dirname "$("$PYTHON" -c 'import sys; print(sys.executable)')")/pmtiles-convert"

mkdir -p "$OUT_DIR"

echo "==> Reprojecting shapefile to EPSG:4326 GeoJSON"
rm -f "$GEOJSON"
ogr2ogr -f GeoJSON -t_srs EPSG:4326 "$GEOJSON" "$SRC_SHP"

echo "==> Building vector tiles with tippecanoe"
rm -f "$MBTILES"
tippecanoe \
  -o "$MBTILES" \
  -l "$LAYER_NAME" \
  -zg \
  --detect-shared-borders \
  --coalesce-densest-as-needed \
  --extend-zooms-if-still-dropping \
  --force \
  "$GEOJSON"

echo "==> Converting mbtiles to pmtiles"
rm -f "$PMTILES"
"$PMTILES_CONVERT" "$MBTILES" "$PMTILES" --overwrite

echo "==> Done: $PMTILES"
echo "Copy/symlink it into public/tiles/lau_results.pmtiles before 'npm run build',"
echo "or mount data/tiles/ at /usr/share/nginx/html/tiles in the Docker container."
