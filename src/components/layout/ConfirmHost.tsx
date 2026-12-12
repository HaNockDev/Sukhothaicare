import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { settleConfirm, useConfirmStore } from "@/stores/confirm";

/** Renders the dialog for askConfirm(). Mounted once, in App. */
export function ConfirmHost() {
	const request = useConfirmStore((s) => s.request);

	if (!request) return null;

	return (
		<ConfirmSheet
			// A new request remounts the dialog, so focus starts on its own safe button.
			key={request.id}
			open
			cancelLabel={request.cancelLabel}
			confirmLabel={request.confirmLabel}
			message={request.message}
			title={request.title}
			tone={request.tone}
			onClose={() => settleConfirm(request, false)}
			onConfirm={() => settleConfirm(request, true)}
		/>
	);
}
