import type { ReactNode } from "react";

import { useLayoutEffect, useRef } from "react";

import { SideRail } from "./SideRail";
import { BottomNav } from "./BottomNav";

type Tab = "home" | "heatmap" | "approve" | "admin" | "account";

/**
 * Picks the navigation chrome for the device. Mobile: the screen fills the
 * whole height and BottomNav floats over its lower edge. Tablet: a
 * persistent left sidebar (SideRail) sits beside the content, the way
 * iPad's own apps (Mail, Notes, Settings) are built, and BottomNav is hidden.
 *
 * The shell keeps --shell-bottom equal to the height BottomNav takes (0 on
 * tablet), so a screen pads its scroll area with it to let the last row
 * scroll clear of the nav.
 */
export function AppShell({ active, children }: { active: Tab; children: ReactNode }) {
	const ref = useRef<HTMLDivElement>(null);

	useLayoutEffect(() => {
		const shell = ref.current;
		const nav = shell?.querySelector<HTMLElement>('[data-shell="bottom"]');

		if (!shell || !nav) return;
		const measure = () => shell.style.setProperty("--shell-bottom", `${nav.offsetHeight}px`);
		const observer = new ResizeObserver(measure);

		observer.observe(nav);
		measure();

		return () => observer.disconnect();
	}, []);

	return (
		<div ref={ref} className="flex h-full bg-ground">
			<SideRail active={active} />
			<div className="relative flex h-full min-w-0 flex-1 flex-col">
				{children}
				<BottomNav active={active} />
			</div>
		</div>
	);
}
