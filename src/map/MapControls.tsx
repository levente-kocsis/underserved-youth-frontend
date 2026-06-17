import {
  CLASSIFICATION_NOT_UNDERSERVED_COLOR,
  CLASSIFICATION_UNDERSERVED_COLOR,
  FIELDS_BY_GROUP,
  INDICATOR_RAMP,
  NO_DATA_COLOR,
  type ChoroplethField,
  type FieldGroup,
} from "./choropleth";

interface MapControlsProps {
  group: FieldGroup;
  onGroupChange: (group: FieldGroup) => void;
  activeField: ChoroplethField;
  onFieldChange: (fieldId: string) => void;
}

const GROUP_OPTIONS: { id: FieldGroup; label: string }[] = [
  { id: "indicators", label: "Indicators" },
  { id: "classification", label: "Classification" },
];

export function MapControls({
  group,
  onGroupChange,
  activeField,
  onFieldChange,
}: MapControlsProps) {
  const fields = FIELDS_BY_GROUP[group];

  return (
    <div className="absolute right-4 top-4 w-64 rounded-lg bg-immersive-blue-black/90 p-4 text-white shadow-lg backdrop-blur">
      <div className="mb-3 flex rounded-md bg-black/20 p-1">
        {GROUP_OPTIONS.map((option) => (
          <button
            key={option.id}
            onClick={() => onGroupChange(option.id)}
            className={`flex-1 rounded-md px-2 py-1 text-sm font-medium transition ${
              group === option.id
                ? "bg-teal-blue text-white"
                : "text-white/70 hover:text-white"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <label className="mb-1 block text-xs uppercase tracking-wide text-white/60">
        Layer
      </label>
      <select
        value={activeField.id}
        onChange={(e) => onFieldChange(e.target.value)}
        className="mb-4 w-full rounded-md bg-black/20 px-2 py-1.5 text-sm text-white"
      >
        {fields.map((field) => (
          <option key={field.id} value={field.id} className="text-black">
            {field.label}
          </option>
        ))}
      </select>

      <Legend activeField={activeField} />
    </div>
  );
}

function Legend({ activeField }: { activeField: ChoroplethField }) {
  if (activeField.group === "indicators") {
    const [min, max] = activeField.domain;
    return (
      <div>
        <div
          className="h-3 w-full rounded"
          style={{
            background: `linear-gradient(to right, ${INDICATOR_RAMP.join(", ")})`,
          }}
        />
        <div className="mt-1 flex justify-between text-xs text-white/70">
          <span>
            {min}
            {activeField.unit}
          </span>
          <span>
            {max}
            {activeField.unit}
          </span>
        </div>
        <LegendSwatch color={NO_DATA_COLOR} label="No data" />
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <LegendSwatch color={CLASSIFICATION_UNDERSERVED_COLOR} label="Underserved" />
      <LegendSwatch color={CLASSIFICATION_NOT_UNDERSERVED_COLOR} label="Not underserved" />
      <LegendSwatch color={NO_DATA_COLOR} label="No data" />
    </div>
  );
}

function LegendSwatch({ color, label }: { color: string; label: string }) {
  return (
    <div className="mt-1 flex items-center gap-2 text-xs text-white/70">
      <span
        className="inline-block h-3 w-3 rounded-sm"
        style={{ backgroundColor: color }}
      />
      <span>{label}</span>
    </div>
  );
}
