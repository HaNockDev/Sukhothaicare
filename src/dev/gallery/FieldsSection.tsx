import type { JSX, ReactNode } from "react";
import type { SelectOption } from "@/components/ui/Select";

import { useState } from "react";
import { Search } from "lucide-react";

import { FieldWell } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";

const options: SelectOption[] = [
	{ value: "bkk", label: "กรุงเทพมหานคร" },
	{ value: "cnx", label: "เชียงใหม่" },
	{ value: "hdy", label: "หาดใหญ่" },
	{ value: "kkc", label: "ขอนแก่น", disabled: true },
];

function Group({ title, children }: { title: string; children: ReactNode }): JSX.Element {
	return (
		<div className="space-y-3">
			<h3 className="font-semibold text-ink-2">{title}</h3>
			<div className="grid gap-5 md:grid-cols-2">{children}</div>
		</div>
	);
}

function SelectDemos(): JSX.Element {
	const [one, setOne] = useState("cnx");
	const [many, setMany] = useState<string[]>(["bkk", "hdy"]);
	const [none, setNone] = useState("");
	const [manyEmpty, setManyEmpty] = useState<string[]>([]);

	return (
		<>
			<Group title="Select">
				<Input
					hint="เลือกจังหวัดที่เกิดเหตุ"
					id="g-sel-empty"
					label="ว่าง"
					options={options}
					type="select"
					value={none}
					onValueChange={setNone}
				/>
				<Input
					searchable
					id="g-sel-filled"
					label="เลือกแล้ว (ค้นหาได้)"
					options={options}
					type="select"
					value={one}
					onValueChange={setOne}
				/>
				<Input
					error="กรุณาเลือกจังหวัด"
					id="g-sel-error"
					label="มีข้อผิดพลาด"
					options={options}
					type="select"
					value=""
				/>
				<Input
					disabled
					id="g-sel-disabled"
					label="ปิดใช้งาน"
					options={options}
					type="select"
					value="bkk"
				/>
				<Input
					isRequired
					id="g-sel-required"
					label="จำเป็น"
					options={options}
					type="select"
					value=""
				/>
			</Group>
			<Group title="Multiselect">
				<Input
					id="g-multi-empty"
					label="ว่าง"
					options={options}
					type="multiselect"
					value={manyEmpty}
					onValueChange={setManyEmpty}
				/>
				<Input
					id="g-multi-filled"
					label="เลือกแล้ว"
					options={options}
					type="multiselect"
					value={many}
					onValueChange={setMany}
				/>
				<Input
					error="เลือกอย่างน้อยหนึ่งพื้นที่"
					id="g-multi-error"
					label="มีข้อผิดพลาด"
					options={options}
					type="multiselect"
					value={[]}
				/>
				<Input
					disabled
					id="g-multi-disabled"
					label="ปิดใช้งาน"
					options={options}
					type="multiselect"
					value={["cnx"]}
				/>
				<Input
					isRequired
					id="g-multi-required"
					label="จำเป็น"
					options={options}
					type="multiselect"
					value={[]}
				/>
			</Group>
		</>
	);
}

export function FieldsSection(): JSX.Element {
	return (
		<section className="space-y-8">
			<h2 className="text-xl font-bold text-ink">Fields</h2>

			<Group title="Text">
				<Input id="g-text-empty" label="ว่าง" placeholder="ชื่อ-นามสกุล" type="text" />
				<Input
					defaultValue="สมชาย ใจดี"
					hint="ใช้ชื่อตามบัตรประชาชน"
					id="g-text-filled"
					label="กรอกแล้ว"
					type="text"
				/>
				<span className="sq-slot is-focus self-start p-1">
					<Input id="g-text-focus" label="โฟกัส (บังคับ)" type="text" />
				</span>
				<Input
					defaultValue="08123"
					error="เบอร์โทรศัพท์ต้องมี 10 หลัก"
					id="g-text-error"
					label="มีข้อผิดพลาด"
					type="tel"
				/>
				<Input
					disabled
					defaultValue="ล็อกไว้"
					id="g-text-disabled"
					label="ปิดใช้งาน"
					type="text"
				/>
				<Input isRequired id="g-text-required" label="จำเป็น" type="text" />
				<Input
					id="g-text-lg"
					label="ขนาด lg"
					leftIcon={<Search />}
					placeholder="ค้นหาจุดเกิดเหตุ"
					size="lg"
					type="search"
				/>
				<div className="space-y-1.5">
					<span className="text-sm font-semibold text-ink">ไม่มีป้ายชื่อ</span>
					<FieldWell>
						<input
							aria-label="ตัวอย่างพื้นผิวช่องกรอก"
							className="min-w-0 flex-1 bg-transparent text-input outline-none placeholder:text-ink-3"
							placeholder="FieldWell เปล่า"
						/>
					</FieldWell>
				</div>
			</Group>

			<Group title="Password">
				<Input id="g-pw-empty" label="ว่าง" type="password" />
				<Input defaultValue="secret-123" id="g-pw-filled" label="กรอกแล้ว" type="password" />
				<Input
					error="รหัสผ่านต้องยาวอย่างน้อย 8 ตัว"
					id="g-pw-error"
					label="มีข้อผิดพลาด"
					type="password"
				/>
				<Input disabled id="g-pw-disabled" label="ปิดใช้งาน" type="password" />
				<Input isRequired id="g-pw-required" label="จำเป็น" type="password" />
			</Group>

			<Group title="Number">
				<Input defaultValue={0} id="g-num-empty" label="เริ่มที่ 0" min={0} type="number" />
				<Input
					defaultValue={3}
					hint="ไม่เกิน 10 คน"
					id="g-num-filled"
					label="กรอกแล้ว (0 ถึง 10)"
					max={10}
					min={0}
					type="number"
				/>
				<Input
					defaultValue={10}
					id="g-num-max"
					label="ที่ค่าสูงสุด"
					max={10}
					min={0}
					type="number"
				/>
				<Input
					defaultValue={0}
					error="ต้องมีผู้ประสบภัยอย่างน้อย 1 คน"
					id="g-num-error"
					label="มีข้อผิดพลาด"
					type="number"
				/>
				<Input
					disabled
					defaultValue={4}
					id="g-num-disabled"
					label="ปิดใช้งาน"
					type="number"
				/>
				<Input
					isRequired
					defaultValue={1}
					id="g-num-required"
					label="จำเป็น"
					size="lg"
					type="number"
				/>
			</Group>

			<Group title="Textarea">
				<Input id="g-ta-empty" label="ว่าง" placeholder="รายละเอียดเหตุการณ์" type="textarea" />
				<Input
					defaultValue="น้ำท่วมสูงประมาณครึ่งเมตร ถนนสายหลักสัญจรไม่ได้"
					hint="ระบุจุดสังเกตใกล้เคียง"
					id="g-ta-filled"
					label="กรอกแล้ว"
					type="textarea"
				/>
				<Input
					error="กรุณากรอกรายละเอียด"
					id="g-ta-error"
					label="มีข้อผิดพลาด"
					type="textarea"
				/>
				<Input
					disabled
					defaultValue="ล็อกไว้"
					id="g-ta-disabled"
					label="ปิดใช้งาน"
					type="textarea"
				/>
				<Input isRequired id="g-ta-required" label="จำเป็น" type="textarea" />
			</Group>

			<SelectDemos />
		</section>
	);
}
