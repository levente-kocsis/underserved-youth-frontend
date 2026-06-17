/**
 * Attribute schema of the LAU (Local Administrative Unit) polygons, as found in
 * data/lau_results.shp via `ogrinfo -al -so`. Adjust if the source shapefile's schema changes.
 */
export interface LauFeatureProperties {
  GISCO_ID: string;
  CNTR_CODE: string;
  COUNTRY: string;
  NUTS2_ID: string;
  NUTS3_ID: string;
  LAU_CODE: string;
  LAU_NAME: string;
  POPULATION: number | null;
  AREA_KM2: number | null;
  DEGURBA: string | null;
  AROP_DGRBA: number | null;
  LEA_DGRBA: number | null;
  ESL_DGRBA: number | null;
  YPOP_DGRBA: number | null;
  YPOP_DG_YR: number | null;
  AROP_EST: number | null;
  LEA_EST: number | null;
  ESL_EST: number | null;
  YPOP_EST: number | null;
  AROP_PCT: number | null;
  LEA_PCT: number | null;
  ESL_PCT: number | null;
  COMPOSITE: number | null;
  COMP_PCT: number | null;
  AROP_UNDR: number | null;
  LEA_UNDR: number | null;
  ESL_UNDR: number | null;
  UND_INCL: number | null;
  AROP_NOTE: string | null;
  LEA_NOTE: string | null;
  ESL_NOTE: string | null;
  COMP_NOTE: string | null;
}
