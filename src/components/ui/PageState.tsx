import type { ReactNode, JSX } from "react";

import { Card } from "@/components/ui/Card";
import { Illustration, type IllustrationName } from "@/components/ui/Illustration";

export interface PageStateProps {
	kind: "403" | "404" | "error" | "chunk" | "offline" | "empty";
	title?: string;
	message?: string;
	action?: ReactNode;
}

const copy = {
	"403": { title: "ไม่มีสิทธิ์เข้าถึง", message: "บัญชีนี้ไม่มีสิทธิ์ดูหน้านี้" },
	"404": { title: "ไม่พบหน้านี้", message: "ตรวจสอบที่อยู่แล้วลองอีกครั้ง" },
	error: { title: "เกิดข้อผิดพลาด", message: "โหลดข้อมูลไม่สำเร็จ ลองอีกครั้ง" },
	chunk: { title: "โหลดหน้าไม่สำเร็จ", message: "ลองโหลดหน้าอีกครั้ง" },
	offline: { title: "ไม่มีการเชื่อมต่อ", message: "ตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง" },
	empty: { title: "ยังไม่มีข้อมูล", message: "เมื่อมีข้อมูลจะแสดงที่นี่" },
} as const;

const illustrations: Partial<Record<PageStateProps["kind"], IllustrationName>> = {
	error: "warning",
	chunk: "cloud-off",
	offline: "cloud-off",
	empty: "clipboard",
};

export function PageState({ kind, title, message, action }: PageStateProps): JSX.Element {
	const numeral = kind === "403" || kind === "404";
	const content = copy[kind];

	return (
		<Card padding="lg">
			<div
				className="page-state flex flex-col items-center gap-2 py-4 text-center"
				role={kind === "error" || kind === "chunk" ? "alert" : undefined}
			>
				{numeral ? (
					<p
						aria-label={kind === "403" ? "403 ไม่มีสิทธิ์เข้าถึง" : "404 ไม่พบหน้านี้"}
						className="page-numeral font-heading leading-none font-bold text-numeral"
						role="img"
					>
						{kind}
					</p>
				) : (
					<Illustration name={illustrations[kind] ?? "warning"} size="md" />
				)}
				<h2 className="font-heading text-lg font-bold text-ink">
					{title ?? content.title}
				</h2>
				<p className="max-w-[30ch] text-sm text-ink-2">{message ?? content.message}</p>
				{action && <div className="mt-2 flex flex-wrap justify-center gap-2">{action}</div>}
			</div>
		</Card>
	);
}
