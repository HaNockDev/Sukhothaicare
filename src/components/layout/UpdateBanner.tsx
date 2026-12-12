// Rendered at the top of App's layout in normal flow (not fixed), so it
// pushes the screen down instead of covering its header.
import { Button } from "@/components/ui/Button";

export function UpdateBanner({
	onUpdate,
	onDismiss,
}: {
	onUpdate: () => void;
	onDismiss: () => void;
}) {
	return (
		<div
			className="flex shrink-0 items-center justify-between gap-3 bg-blue-600 px-4 pb-2 text-[0.875rem] text-white"
			role="status"
			style={{ paddingTop: "calc(env(safe-area-inset-top) + 0.5rem)" }}
		>
			<span>มีเวอร์ชันใหม่</span>
			<div className="flex items-center gap-2">
				<Button size="sm" type="button" variant="secondary" onClick={onDismiss}>
					ภายหลัง
				</Button>
				<Button size="sm" type="button" variant="secondary" onClick={onUpdate}>
					อัปเดต
				</Button>
			</div>
		</div>
	);
}
