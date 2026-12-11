import type { JSX } from "react";

import { useState } from "react";
import { Droplets, Gauge, Thermometer, Waves } from "lucide-react";

import { Alert } from "@/components/ui/Alert";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { Dialog } from "@/components/ui/Dialog";
import { Pill, type Tone } from "@/components/ui/Pill";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatTile } from "@/components/ui/StatTile";

const TONES: Tone[] = ["neutral", "danger", "warning", "success", "info", "accent"];

export function SurfacesSection(): JSX.Element {
	const [dialog, setDialog] = useState(false);
	const [sheet, setSheet] = useState(false);
	const [confirm, setConfirm] = useState(false);
	const [reason, setReason] = useState("");

	return (
		<section className="grid gap-6">
			<h2 className="text-2xl font-bold">Surfaces and overlays</h2>

			<div className="grid gap-3">
				<h3 className="text-lg font-bold">Card</h3>
				<div className="grid gap-4 sm:grid-cols-2">
					<Card padding="md">
						<p className="font-bold">Padding md</p>
						<p className="text-sm text-ink-2">Raised 1, radius md.</p>
					</Card>
					<Card as="section" padding="lg">
						<p className="font-bold">Padding lg</p>
						<p className="text-sm text-ink-2">Rendered as a section.</p>
					</Card>
				</div>
			</div>

			<div className="grid gap-3">
				<h3 className="text-lg font-bold">StatTile</h3>
				<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
					<StatTile
						icon={<Droplets size={22} />}
						label="ระดับน้ำ"
						tone="info"
						unit="ซม."
						value="128"
					/>
					<StatTile
						icon={<Gauge size={22} />}
						label="ฝนสะสม"
						tone="warning"
						unit="มม./ชม."
						value="42.5"
					/>
					<StatTile icon={<Waves size={22} />} label="พื้นที่เสี่ยง" tone="danger" value="12" />
					<StatTile icon={<Thermometer size={22} />} label="อุณหภูมิ" unit="°C" value="31" />
				</div>
			</div>

			<div className="grid gap-3">
				<h3 className="text-lg font-bold">Pill</h3>
				<div className="flex flex-wrap gap-2">
					{TONES.map((tone) => (
						<Pill key={tone} tone={tone}>
							{tone}
						</Pill>
					))}
					<Pill dot={false} tone="neutral">
						no dot
					</Pill>
				</div>
			</div>

			<div className="grid gap-3">
				<h3 className="text-lg font-bold">Alert</h3>
				<Alert
					action={<Button variant="secondary">ลองอีกครั้ง</Button>}
					title="ส่งข้อมูลไม่สำเร็จ"
					tone="danger"
				>
					ตรวจสอบการเชื่อมต่อแล้วลองใหม่
				</Alert>
				<Alert title="ระดับน้ำเพิ่มขึ้น" tone="warning">
					คาดว่าถึงระดับเตือนภัยภายใน 2 ชั่วโมง
				</Alert>
				<Alert tone="success">บันทึกรายงานแล้ว</Alert>
				<Alert title="ข้อมูลอัปเดตทุก 15 นาที" tone="info">
					ค่าที่แสดงอาจล่าช้าเล็กน้อย
				</Alert>
			</div>

			<div className="grid gap-3">
				<h3 className="text-lg font-bold">Skeleton</h3>
				<Card>
					<Skeleton lines={1} />
					<Skeleton lines={3} />
				</Card>
			</div>

			<div className="grid gap-3">
				<h3 className="text-lg font-bold">Dialog, sheet, confirm</h3>
				<div className="flex flex-wrap gap-3">
					<Button onClick={() => setDialog(true)}>Open dialog</Button>
					<Button variant="secondary" onClick={() => setSheet(true)}>
						Open sheet (40 rows)
					</Button>
					<Button variant="danger" onClick={() => setConfirm(true)}>
						Danger confirm
					</Button>
				</div>
			</div>

			<Dialog
				description="Sheet under 768px, centred from 768px."
				footer={<Button onClick={() => setDialog(false)}>ปิด</Button>}
				open={dialog}
				title="Dialog"
				onClose={() => setDialog(false)}
			>
				<p className="text-ink-2">Escape, the backdrop and the button all close it.</p>
			</Dialog>

			<BottomSheet
				footer={<Button onClick={() => setSheet(false)}>ปิด</Button>}
				open={sheet}
				title="Bottom sheet"
				onClose={() => setSheet(false)}
			>
				<ul className="grid gap-2">
					{Array.from({ length: 40 }, (_, i) => (
						<li key={i} className="rounded-clay-xs bg-well px-3 py-2 text-sm">
							Row {i + 1}
						</li>
					))}
				</ul>
			</BottomSheet>

			<ConfirmSheet
				confirmLabel="ปฏิเสธรายงาน"
				message="รายงานนี้จะถูกปฏิเสธและแจ้งผู้ส่ง"
				open={confirm}
				title="ปฏิเสธรายงาน"
				tone="danger"
				onClose={() => setConfirm(false)}
				onConfirm={() => new Promise<void>((resolve) => setTimeout(resolve, 1200))}
			>
				<label className="grid gap-1 text-sm font-semibold" htmlFor="gallery-reason">
					เหตุผล
					<textarea
						className="min-h-20 rounded-clay-xs bg-well p-3 text-input font-normal"
						id="gallery-reason"
						value={reason}
						onChange={(e) => setReason(e.target.value)}
					/>
				</label>
			</ConfirmSheet>
		</section>
	);
}
