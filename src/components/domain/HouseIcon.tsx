import { House } from "lucide-react";

/**
 * Shared house icon for anything that represents a *household* (item 4 —
 * the home list, the approve queue, and the approve-detail header all
 * show a household as their primary unit now, not a person, so each gets
 * a house glyph instead of just a colored risk dot).
 */
export function HouseIcon({ className }: { className?: string }) {
	return <House className={className} strokeWidth={2.2} />;
}
