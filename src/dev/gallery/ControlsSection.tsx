import type { JSX } from "react";

import { Check, Plus, Zap } from "lucide-react";

import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Toggle } from "@/components/ui/Toggle";

const variants: ButtonVariant[] = ["primary", "secondary", "danger", "ghost", "plain"];
const sizes: ButtonSize[] = ["sm", "md", "lg"];

export function ControlsSection(): JSX.Element {
	return (
		<section className="space-y-8">
			<h2 className="text-xl font-bold text-ink">Controls</h2>
			<div className="space-y-5">
				{variants.map((variant) => (
					<div key={variant} className="space-y-2">
						<h3 className="font-semibold text-ink-2 capitalize">{variant}</h3>
						<div className="flex flex-wrap items-center gap-3">
							{sizes.map((size) => (
								<Button key={size} leftIcon={<Zap />} size={size} variant={variant}>
									{size}
								</Button>
							))}
							<Button className="is-pressed" variant={variant}>
								Pressed
							</Button>
							<span className="sq-slot is-focus p-1">
								<Button variant={variant}>Focus</Button>
							</span>
							<Button disabled variant={variant}>
								Disabled
							</Button>
							<Button isLoading variant={variant}>
								Loading
							</Button>
						</div>
					</div>
				))}
			</div>
			<div className="flex flex-wrap items-center gap-3">
				<IconButton icon={<Plus />} label="เพิ่ม" />
				<Chip selected icon={<Check />} onSelectedChange={() => {}}>
					Selected
				</Chip>
				<Chip selected={false} onSelectedChange={() => {}}>
					Unselected
				</Chip>
				<SegmentedControl
					label="มุมมอง"
					options={[
						{ value: "map", label: "แผนที่" },
						{ value: "list", label: "รายการ" },
					]}
					value="map"
					onChange={() => {}}
				/>
				<Toggle checked label="การแจ้งเตือน" onChange={() => {}} />
				<Toggle checked={false} label="โหมดเงียบ" onChange={() => {}} />
			</div>
		</section>
	);
}
