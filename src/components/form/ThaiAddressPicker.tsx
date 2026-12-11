import { Section } from "./Section";
import { SearchableSelect } from "./SearchableSelect";

import { useThaiAddressReady } from "@/hooks/useThaiAddressReady";
import {
	listProvinces,
	listDistricts,
	listSubdistricts,
	findSubdistrict,
} from "@/utils/thaiAddress";

/**
 * Three dependent pickers — จังหวัด → อำเภอ → ตำบล — reading from the
 * standard Thai administrative-division dataset (utils/thaiAddress.ts), per
 * item 5. Picking a subdistrict also fills in its postal code automatically.
 * Changing an earlier level clears the ones after it, same as every other
 * cascading-address picker (Shopee, government e-service forms, etc.).
 *
 * Built on SearchableSelect (type-to-filter, custom-rendered list) rather
 * than a native <select> — item 3 asked for จังหวัด specifically to work
 * like the "โรงพยาบาล" autocomplete (77 provinces is a long list to scroll
 * natively), and item 4 is that อำเภอ/ตำบล's *list* text was still small
 * even after the closed-trigger font-size fix, which a native <select>'s
 * OS-drawn dropdown can't take CSS for — this list is plain markup, so its
 * text size is fully ours to control, for all three levels alike.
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
	onChange: (next: {
		provinceCode: string | null;
		districtCode: string | null;
		subdistrictCode: string | null;
		postalCode: string;
	}) => void;
}) {
	// The address dataset loads on demand; every level stays in its disabled
	// state until it has arrived.
	const ready = useThaiAddressReady();
	const provinces = listProvinces();
	const districts = listDistricts(provinceCode);
	const subdistricts = listSubdistricts(provinceCode, districtCode);

	return (
		<div className="grid grid-cols-1 gap-3 tablet:grid-cols-3">
			<Section required title="จังหวัด">
				<SearchableSelect
					disabled={!ready}
					disabledPlaceholder="พิมพ์เพื่อค้นหาจังหวัด"
					options={provinces.map((p) => ({ code: p.code, name: p.name }))}
					placeholder="พิมพ์เพื่อค้นหาจังหวัด"
					value={provinceCode}
					onChange={(code) =>
						onChange({
							provinceCode: code,
							districtCode: null,
							subdistrictCode: null,
							postalCode: "",
						})
					}
				/>
			</Section>

			<Section required title="อำเภอ / เขต">
				<SearchableSelect
					disabled={!ready || !provinceCode}
					disabledPlaceholder="เลือกจังหวัดก่อน"
					options={districts.map((d) => ({ code: d.code, name: d.name }))}
					placeholder="พิมพ์เพื่อค้นหาอำเภอ"
					value={districtCode}
					onChange={(code) =>
						onChange({
							provinceCode,
							districtCode: code,
							subdistrictCode: null,
							postalCode: "",
						})
					}
				/>
			</Section>

			<Section required title="ตำบล / แขวง">
				<SearchableSelect
					disabled={!ready || !districtCode}
					disabledPlaceholder="เลือกอำเภอก่อน"
					options={subdistricts.map((s) => ({ code: s.code, name: s.name }))}
					placeholder="พิมพ์เพื่อค้นหาตำบล"
					value={subdistrictCode}
					onChange={(code) => {
						const sub = findSubdistrict(provinceCode, districtCode, code);

						onChange({
							provinceCode,
							districtCode,
							subdistrictCode: code,
							postalCode: sub?.zipcode ?? "",
						});
					}}
				/>
			</Section>
		</div>
	);
}
