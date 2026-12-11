import rawProvinces from "@/data/thaiAddress.json";

// Standard Thai administrative-division dataset (province → อำเภอ → ตำบล,
// with the postal code attached at the ตำบล level) — generated once from the
// `thai-address-database` package's search tables (see git history) rather
// than shipped as a runtime dependency, since that package's own search API
// caps results at 20 unless you know to override it. Three dependent
// dropdowns (ตำบล/อำเภอ/จังหวัด) read from this instead of free text, so
// there's no more "กทม" vs "กรุงเทพ" vs "กรุงเทพมหานคร" typo drift.
//
// The `code` fields are stable strings we assigned (e.g. "p5-d2-s13"), not
// official PSGC codes — this package's data doesn't carry those — but they
// are stable across app sessions, which is all the UI needs to key a select.

export interface ThaiSubdistrict {
  code: string;
  name: string;
  zipcode: string;
}
export interface ThaiDistrict {
  code: string;
  name: string;
  subdistricts: ThaiSubdistrict[];
}
export interface ThaiProvince {
  code: string;
  name: string;
  districts: ThaiDistrict[];
}

const PROVINCES = rawProvinces as ThaiProvince[];

export function listProvinces(): ThaiProvince[] {
  return PROVINCES;
}

export function findProvince(code: string | null): ThaiProvince | undefined {
  return code ? PROVINCES.find((p) => p.code === code) : undefined;
}

export function listDistricts(provinceCode: string | null): ThaiDistrict[] {
  return findProvince(provinceCode)?.districts ?? [];
}

export function findDistrict(provinceCode: string | null, districtCode: string | null): ThaiDistrict | undefined {
  if (!districtCode) return undefined;

  return listDistricts(provinceCode).find((d) => d.code === districtCode);
}

export function listSubdistricts(provinceCode: string | null, districtCode: string | null): ThaiSubdistrict[] {
  return findDistrict(provinceCode, districtCode)?.subdistricts ?? [];
}

export function findSubdistrict(
  provinceCode: string | null,
  districtCode: string | null,
  subdistrictCode: string | null
): ThaiSubdistrict | undefined {
  if (!subdistrictCode) return undefined;

  return listSubdistricts(provinceCode, districtCode).find((s) => s.code === subdistrictCode);
}
