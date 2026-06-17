import { useState } from "react";
import { MapView } from "./MapView";
import { MapControls } from "./MapControls";
import { FIELDS_BY_GROUP, INDICATOR_FIELDS, type FieldGroup } from "./choropleth";

export function MapDashboard() {
  const [group, setGroup] = useState<FieldGroup>("indicators");
  const [fieldId, setFieldId] = useState<string>(INDICATOR_FIELDS[0].id);

  const fields = FIELDS_BY_GROUP[group];
  const activeField = fields.find((field) => field.id === fieldId) ?? fields[0];

  function handleGroupChange(nextGroup: FieldGroup) {
    setGroup(nextGroup);
    setFieldId(FIELDS_BY_GROUP[nextGroup][0].id);
  }

  return (
    <div className="relative h-full w-full">
      <MapView activeField={activeField} />
      <MapControls
        group={group}
        onGroupChange={handleGroupChange}
        activeField={activeField}
        onFieldChange={setFieldId}
      />
    </div>
  );
}
