import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Protocol } from "pmtiles";
import {
  buildFillColorExpression,
  buildTooltipHtml,
  CHOROPLETH_FILL_OPACITY,
  RAW_FILL_COLOR,
  RAW_FILL_OPACITY,
  type ChoroplethField,
} from "./choropleth";
import type { LauFeatureProperties } from "../types/lauFeature";

const TILES_URL = new URL(
  "/tiles/lau_results.pmtiles",
  window.location.origin,
).toString();
const SOURCE_LAYER = "lau_results";

interface MapViewProps {
  activeField: ChoroplethField | null;
}

export function MapView({ activeField }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const activeFieldRef = useRef(activeField);

  useEffect(() => {
    activeFieldRef.current = activeField;
  }, [activeField]);

  useEffect(() => {
    if (!containerRef.current) return;

    const protocol = new Protocol();
    maplibregl.addProtocol("pmtiles", protocol.tile);

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          lau: {
            type: "vector",
            url: `pmtiles://${TILES_URL}`,
            promoteId: "GISCO_ID",
          },
        },
        layers: [
          {
            id: "background",
            type: "background",
            paint: { "background-color": "#22404D" },
          },
          {
            id: "lau-fill",
            type: "fill",
            source: "lau",
            "source-layer": SOURCE_LAYER,
            paint: {
              "fill-color": RAW_FILL_COLOR,
              "fill-opacity": RAW_FILL_OPACITY,
            },
          },
          {
            id: "lau-outline",
            type: "line",
            source: "lau",
            "source-layer": SOURCE_LAYER,
            paint: {
              "line-color": "#00C0CA",
              "line-width": 0.5,
            },
          },
          {
            id: "lau-hover-outline",
            type: "line",
            source: "lau",
            "source-layer": SOURCE_LAYER,
            paint: {
              "line-color": "#FFFFFF",
              "line-width": ["case", ["boolean", ["feature-state", "hover"], false], 2.5, 0],
            },
          },
        ],
      },
      center: [15, 50],
      zoom: 3,
    });
    mapRef.current = map;

    const popup = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      className: "lau-tooltip",
      maxWidth: "280px",
      offset: 12,
    });

    let hoveredId: string | number | null = null;

    const clearHover = () => {
      if (hoveredId !== null) {
        map.setFeatureState({ source: "lau", sourceLayer: SOURCE_LAYER, id: hoveredId }, { hover: false });
        hoveredId = null;
      }
    };

    map.on("mousemove", "lau-fill", (e) => {
      map.getCanvas().style.cursor = "pointer";
      const feature = e.features?.[0];
      if (!feature) return;

      if (feature.id !== hoveredId) {
        clearHover();
        hoveredId = feature.id ?? null;
        if (hoveredId !== null) {
          map.setFeatureState({ source: "lau", sourceLayer: SOURCE_LAYER, id: hoveredId }, { hover: true });
        }
      }

      const properties = feature.properties as unknown as LauFeatureProperties;
      popup
        .setLngLat(e.lngLat)
        .setHTML(buildTooltipHtml(properties, activeFieldRef.current))
        .addTo(map);
    });

    map.on("mouseleave", "lau-fill", () => {
      map.getCanvas().style.cursor = "";
      clearHover();
      popup.remove();
    });

    return () => {
      popup.remove();
      map.remove();
      mapRef.current = null;
      maplibregl.removeProtocol("pmtiles");
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const applyPaint = () => {
      if (activeField) {
        map.setPaintProperty(
          "lau-fill",
          "fill-color",
          buildFillColorExpression(activeField),
        );
        map.setPaintProperty("lau-fill", "fill-opacity", CHOROPLETH_FILL_OPACITY);
      } else {
        map.setPaintProperty("lau-fill", "fill-color", RAW_FILL_COLOR);
        map.setPaintProperty("lau-fill", "fill-opacity", RAW_FILL_OPACITY);
      }
    };

    if (map.isStyleLoaded()) {
      applyPaint();
    } else {
      map.once("load", applyPaint);
    }
  }, [activeField]);

  return <div ref={containerRef} className="h-full w-full" />;
}
