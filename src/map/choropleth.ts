import type { LauFeatureProperties } from "../types/lauFeature";

export type FieldGroup = "indicators" | "classification";

interface BaseField {
  id: keyof LauFeatureProperties;
  label: string;
}

export interface IndicatorField extends BaseField {
  group: "indicators";
  /** [min, max] used to build the color ramp, derived from the data's observed range. */
  domain: [number, number];
  unit: string;
}

export interface ClassificationField extends BaseField {
  group: "classification";
}

export type ChoroplethField = IndicatorField | ClassificationField;

const AROP_EST_FIELD: IndicatorField = {
  id: "AROP_EST",
  label: "At risk of poverty",
  group: "indicators",
  domain: [0, 65],
  unit: "%",
};

const ESL_EST_FIELD: IndicatorField = {
  id: "ESL_EST",
  label: "Early school leavers",
  group: "indicators",
  domain: [0, 45],
  unit: "%",
};

const LEA_EST_FIELD: IndicatorField = {
  id: "LEA_EST",
  label: "Low educational attainment",
  group: "indicators",
  domain: [0, 70],
  unit: "%",
};

export const INDICATOR_FIELDS: IndicatorField[] = [
  AROP_EST_FIELD,
  ESL_EST_FIELD,
  LEA_EST_FIELD,
];

export const CLASSIFICATION_FIELDS: ClassificationField[] = [
  { id: "AROP_UNDR", label: "At risk of poverty", group: "classification" },
  { id: "LEA_UNDR", label: "Low educational attainment", group: "classification" },
  { id: "ESL_UNDR", label: "Early school leavers", group: "classification" },
  { id: "UND_INCL", label: "Composite", group: "classification" },
];

export const FIELDS_BY_GROUP: Record<FieldGroup, ChoroplethField[]> = {
  indicators: INDICATOR_FIELDS,
  classification: CLASSIFICATION_FIELDS,
};

/** Sequential ramp built from the brand palette, light (low) to dark (high). */
export const INDICATOR_RAMP = ["#C2EDF0", "#00C0CA", "#008B9C", "#22404D"];
export const CLASSIFICATION_NOT_UNDERSERVED_COLOR = "#C2EDF0";
export const CLASSIFICATION_UNDERSERVED_COLOR = "#008B9C";
export const NO_DATA_COLOR = "#9CA3AF";

export const CHOROPLETH_FILL_OPACITY = 0.75;
export const RAW_FILL_COLOR = "#C2EDF0";
export const RAW_FILL_OPACITY = 0.45;

/** Builds a MapLibre fill-color expression for the given field's data type. */
export function buildFillColorExpression(field: ChoroplethField): unknown[] {
  return field.group === "indicators"
    ? buildIndicatorExpression(field)
    : buildClassificationExpression(field);
}

function buildIndicatorExpression(field: IndicatorField): unknown[] {
  const [min, max] = field.domain;
  const step = (max - min) / (INDICATOR_RAMP.length - 1);
  const interpolateStops = INDICATOR_RAMP.flatMap((color, i) => [min + step * i, color]);

  return [
    "case",
    ["!=", ["typeof", ["get", field.id]], "number"],
    NO_DATA_COLOR,
    ["interpolate", ["linear"], ["get", field.id], ...interpolateStops],
  ];
}

function buildClassificationExpression(field: ClassificationField): unknown[] {
  return [
    "match",
    ["get", field.id],
    0,
    CLASSIFICATION_NOT_UNDERSERVED_COLOR,
    1,
    CLASSIFICATION_UNDERSERVED_COLOR,
    NO_DATA_COLOR,
  ];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex([r, g, b]: [number, number, number]): string {
  return `#${[r, g, b].map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`;
}

/** Mirrors buildIndicatorExpression's ramp in JS, so tooltip swatches match the map's fill colors. */
function colorForIndicatorValue(value: number, field: IndicatorField): string {
  const [min, max] = field.domain;
  const t = Math.min(Math.max((value - min) / (max - min), 0), 1);
  const segments = INDICATOR_RAMP.length - 1;
  const segment = Math.min(Math.floor(t * segments), segments - 1);
  const segmentT = t * segments - segment;
  const from = hexToRgb(INDICATOR_RAMP[segment]);
  const to = hexToRgb(INDICATOR_RAMP[segment + 1]);
  const rgb = from.map((c, i) => c + (to[i] - c) * segmentT) as [number, number, number];
  return rgbToHex(rgb);
}

function dot(color: string): string {
  return `<span class="inline-block h-2 w-2 rounded-full shrink-0" style="background-color:${color}"></span>`;
}

function indicatorRow(properties: LauFeatureProperties, field: IndicatorField): string {
  const value = properties[field.id];
  const hasValue = typeof value === "number";
  const color = hasValue ? colorForIndicatorValue(value, field) : NO_DATA_COLOR;
  const text = hasValue ? `${value.toFixed(1)}${field.unit}` : "No data";

  return `
    <div class="flex items-center justify-between gap-3 py-0.5">
      <span class="flex items-center gap-1.5 text-white/80">${dot(color)}${escapeHtml(field.label)}</span>
      <span class="font-medium tabular-nums">${text}</span>
    </div>
  `;
}

function classificationRow(properties: LauFeatureProperties, field: ClassificationField): string {
  const value = properties[field.id];
  const color =
    value === 1
      ? CLASSIFICATION_UNDERSERVED_COLOR
      : value === 0
        ? CLASSIFICATION_NOT_UNDERSERVED_COLOR
        : NO_DATA_COLOR;
  const text = value === 1 ? "Underserved" : value === 0 ? "Not underserved" : "No data";

  return `
    <div class="flex items-center justify-between gap-3 py-0.5">
      <span class="flex items-center gap-1.5 text-white/80">${dot(color)}${escapeHtml(field.label)}</span>
      <span class="font-semibold tabular-nums">${text}</span>
    </div>
  `;
}

/** Builds the HTML shown in the hover tooltip for a feature's properties. */
export function buildTooltipHtml(
  properties: LauFeatureProperties,
  activeField: ChoroplethField | null,
): string {
  const header = `
    <div class="flex items-baseline justify-between gap-3">
      <span class="text-sm font-semibold">${escapeHtml(properties.LAU_NAME ?? "Unknown")}</span>
      <span class="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white/80">${escapeHtml(properties.CNTR_CODE ?? "")}</span>
    </div>
  `;

  if (!activeField) return header;

  const divider = `<div class="my-1.5 h-px bg-white/15"></div>`;

  const body =
    activeField.group === "indicators"
      ? indicatorRow(properties, activeField)
      : classificationRow(properties, activeField) +
        `<div class="mt-1.5 border-t border-white/10 pt-1.5">${INDICATOR_FIELDS.map((field) => indicatorRow(properties, field)).join("")}</div>`;

  return header + divider + body;
}
