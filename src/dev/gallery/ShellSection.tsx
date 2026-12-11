import type { JSX } from "react";

import { useState } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { Clay } from "@/components/ui/Clay";
import { Button } from "@/components/ui/Button";
import { Illustration, type IllustrationName } from "@/components/ui/Illustration";
import { PageState } from "@/components/ui/PageState";

const kinds = ["403", "404", "error", "chunk", "offline", "empty"] as const;
const illustrations: IllustrationName[] = [
	"clipboard",
	"house",
	"map",
	"magnifier",
	"warning",
	"cloud-off",
	"lock",
];

export function ShellSection(): JSX.Element {
	const [saved, setSaved] = useState(false);

	return (
		<section className="grid gap-6">
			<h2 className="text-2xl font-bold">Shell and page states</h2>
			<div className="grid gap-3">
				<PageHeader
					subtitle="ตรวจสอบสถานะและลองการทำงานของแถบด้านล่าง"
					title="รายละเอียดพื้นที่"
					trailing={
						<Button size="sm" onClick={() => setSaved((value) => !value)}>
							{saved ? "บันทึกแล้ว" : "บันทึก"}
						</Button>
					}
				/>
				<Clay className="flex gap-3 rounded-clay-md p-4" level="raised-1" radius="md">
					<Button variant="secondary">ยกเลิก</Button>
					<Button onClick={() => setSaved(true)}>ยืนยัน</Button>
				</Clay>
			</div>
			<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{kinds.map((kind) => (
					<PageState key={kind} kind={kind} />
				))}
			</div>
			<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
				{illustrations.map((name) => (
					<Clay
						key={name}
						className="flex min-h-32 flex-col items-center justify-center gap-2 rounded-clay-md p-3 text-sm text-ink-2"
						level="raised-1"
						radius="md"
					>
						<Illustration name={name} size="md" />
						<span>{name}</span>
					</Clay>
				))}
			</div>
		</section>
	);
}
