// Hospitals the vulnerable-household survey is realistically going to
// reference: the provincial hospital plus one per อำเภอ in Sukhothai (the
// province this platform serves), plus the nearest out-of-province referral
// hospitals อสม. commonly mention. This isn't the full national hospital
// master list (there's no single clean open dataset for that we could pull
// in during this pass) — the field stays free-typeable (see
// AutocompleteInput), this list only powers the suggestions.
export const SUKHOTHAI_AREA_HOSPITALS: string[] = [
  "โรงพยาบาลสุโขทัย",
  "โรงพยาบาลศรีสังวรสุโขทัย",
  "โรงพยาบาลบ้านด่านลานหอย",
  "โรงพยาบาลคีรีมาศ",
  "โรงพยาบาลกงไกรลาศ",
  "โรงพยาบาลศรีสัชนาลัย",
  "โรงพยาบาลศรีสำโรง",
  "โรงพยาบาลสวรรคโลก",
  "โรงพยาบาลศรีนคร",
  "โรงพยาบาลทุ่งเสลี่ยม",
  "โรงพยาบาลส่งเสริมสุขภาพตำบล (รพ.สต.) ในพื้นที่",
  "โรงพยาบาลพุทธชินราช พิษณุโลก",
  "โรงพยาบาลมหาวิทยาลัยนเรศวร",
];
