import { Section } from "./FormPrimitives";
import { listProvinces, listDistricts, listSubdistricts, findSubdistrict } from "../lib/thaiAddress";

/**
 * Three dependent dropdowns — จังหวัด → อำเภอ → ตำบล — reading from the
 * standard Thai administrative-division dataset (lib/thaiAddress.ts), per
 * item 5. Picking a subdistrict also fills in its postal code automatically.
 * Changing an earlier level clears the ones after it, same as every other
 * cascading-address picker (Shopee, government e-service forms, etc.).
 */
export function ThaiAddressPicker({
  provinceCode,
  districtCode,
  subdistrictCode,
  onChange,
}: {
  provinceCode: string | null;
  districtCode: string | null;
  subdistrictCode: string | null;
  onChange: (next: { provinceCode: string | null; districtCode: string | null; subdistrictCode: string | null; postalCode: string }) => void;
}) {
  const provinces = listProvinces();
  const districts = listDistricts(provinceCode);
  const subdistricts = listSubdistricts(provinceCode, districtCode);

  const selectClass =
    "w-full box-border border border-ink-200 rounded-xl px-3 py-2.5 text-[13px] text-ink-900 tablet:text-sm tablet:py-3 bg-white disabled:bg-ink-50 disabled:text-ink-400";

  return (
    <div className="grid grid-cols-1 gap-3 tablet:grid-cols-3">
      <Section title="จังหวัด" required>
        <select
          className={selectClass}
          value={provinceCode ?? ""}
          onChange={(e) =>
            onChange({ provinceCode: e.target.value || null, districtCode: null, subdistrictCode: null, postalCode: "" })
          }
        >
          <option value="">เลือกจังหวัด</option>
          {provinces.map((p) => (
            <option key={p.code} value={p.code}>
              {p.name}
            </option>
          ))}
        </select>
      </Section>

      <Section title="อำเภอ / เขต" required>
        <select
          className={selectClass}
          value={districtCode ?? ""}
          disabled={!provinceCode}
          onChange={(e) =>
            onChange({ provinceCode, districtCode: e.target.value || null, subdistrictCode: null, postalCode: "" })
          }
        >
          <option value="">{provinceCode ? "เลือกอำเภอ" : "เลือกจังหวัดก่อน"}</option>
          {districts.map((d) => (
            <option key={d.code} value={d.code}>
              {d.name}
            </option>
          ))}
        </select>
      </Section>

      <Section title="ตำบล / แขวง" required>
        <select
          className={selectClass}
          value={subdistrictCode ?? ""}
          disabled={!districtCode}
          onChange={(e) => {
            const code = e.target.value || null;
            const sub = findSubdistrict(provinceCode, districtCode, code);
            onChange({ provinceCode, districtCode, subdistrictCode: code, postalCode: sub?.zipcode ?? "" });
          }}
        >
          <option value="">{districtCode ? "เลือกตำบล" : "เลือกอำเภอก่อน"}</option>
          {subdistricts.map((s) => (
            <option key={s.code} value={s.code}>
              {s.name}
            </option>
          ))}
        </select>
      </Section>
    </div>
  );
}
