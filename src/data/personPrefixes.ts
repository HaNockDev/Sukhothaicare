/**
 * คำนำหน้าชื่อ suggestions for a household member (item 5) — offered via
 * AutocompleteInput, same pattern as "โรงพยาบาล" (components/form/AutocompleteInput.tsx):
 * common prefixes are one tap away, but staff can still type one that
 * isn't listed (ยศ, คุณหญิง, พระ, ...). Deliberately a broader, free-text-
 * friendly list than utils/namePrefixes.ts's 4-option enum, which is only
 * for a surveyor's own account prefix at registration — a household
 * member being surveyed is far more likely to be a child or an elderly
 * person than the account-holder is.
 */
export const PERSON_PREFIXES: string[] = ["นาย", "นาง", "นางสาว", "เด็กชาย", "เด็กหญิง", "คุณ"];
