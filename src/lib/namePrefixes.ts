/**
 * คำนำหน้าชื่อ options for Register.tsx. "other" shows a free-text field
 * next to it (เช่น ยศ/ตำแหน่งทางราชการ) same pattern as SURVEYOR_ROLES'
 * "other" option in roles.ts.
 */
export type NamePrefix = "mr" | "mrs" | "miss" | "other";

export const NAME_PREFIXES: { value: NamePrefix; label: string }[] = [
  { value: "mr", label: "นาย" },
  { value: "mrs", label: "นาง" },
  { value: "miss", label: "นางสาว" },
  { value: "other", label: "อื่น ๆ" },
];
