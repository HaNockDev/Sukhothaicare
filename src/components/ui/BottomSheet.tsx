import type { JSX } from "react";

import { useLayoutEffect } from "react";

import { Dialog, type DialogProps } from "@/components/ui/Dialog";

export type BottomSheetProps = Omit<DialogProps, "presentation">;

// Opening a sheet from another sheet is a caller rule: the sheet always opens,
// and in development a second open sheet logs a warning.
let openSheets = 0;

export function BottomSheet({ open, ...rest }: BottomSheetProps): JSX.Element {
	useLayoutEffect(() => {
		if (!open) return;

		if (import.meta.env.DEV && openSheets >= 1) {
			// eslint-disable-next-line no-console
			console.warn("BottomSheet: a sheet was opened while another sheet is already open.");
		}

		openSheets += 1;

		return () => {
			openSheets -= 1;
		};
	}, [open]);

	return <Dialog {...rest} open={open} presentation="sheet" />;
}
