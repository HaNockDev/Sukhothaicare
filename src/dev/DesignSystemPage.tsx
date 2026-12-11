import type { JSX } from "react";

import { FoundationsSection } from "@/dev/gallery/FoundationsSection";
import { SurfacesSection } from "@/dev/gallery/SurfacesSection";
import { ControlsSection } from "@/dev/gallery/ControlsSection";
import { FieldsSection } from "@/dev/gallery/FieldsSection";
import { ShellSection } from "@/dev/gallery/ShellSection";

export default function DesignSystemPage(): JSX.Element {
	return (
		<main className="h-full overflow-y-auto bg-ground p-4 text-ink tablet:p-8">
			<div className="mx-auto flex max-w-6xl flex-col gap-10 pb-10">
				<header className="space-y-2">
					<p className="text-sm font-semibold text-accent-ink">Sukhothaicare · DEV</p>
					<h1 className="text-3xl font-bold">Clay design system</h1>
					<p className="max-w-2xl text-ink-2">
						ตัวอย่างพื้นผิว ปุ่ม ช่องกรอก และสถานะสำหรับตรวจสอบระบบออกแบบ
					</p>
				</header>
				<FoundationsSection />
				<SurfacesSection />
				<ControlsSection />
				<FieldsSection />
				<ShellSection />
			</div>
		</main>
	);
}
