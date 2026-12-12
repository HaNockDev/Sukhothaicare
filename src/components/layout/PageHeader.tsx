import { useEffect, useState } from "react";
import { Bell, Menu, Type, UserRound, X } from "lucide-react";

import { getProfile } from "@/services/authProfile";
import { useSettingsStore } from "@/stores/settings";
import appLogo from "@/assets/login-logo-framed.jpg";
import { RoleBadge } from "@/components/domain/RoleBadge";
import { SyncStatus } from "@/components/domain/SyncStatus";
import { Clay, FontSizeControl, IconButton } from "@/components/ui";

/** Bottom-corner radius of the header card; its top edge sits flush with the screen. */
const HEADER_RADIUS = 24;

/**
 * App bar for every top-level screen (Home, Heatmap, ApproveList,
 * AdminUsers), laid out like Flood Guard's top bar: brand on the left, the
 * sync pill, bell and a menu button on the right. The menu holds the
 * signed-in user's role and the font-size control, so the bar stays one
 * short row on a phone.
 *
 * The card is attached to the top edge of the screen, so only its bottom
 * corners are rounded.
 *
 * `greeting` swaps the title for "สวัสดี, <ชื่อ>" on Home. The bell is
 * decorative until there is a notifications feature behind it.
 */
export function PageHeader({
	title,
	subtitle,
	greeting,
}: {
	title: string;
	subtitle?: string;
	greeting?: boolean;
}) {
	const profile = getProfile();
	const displayTitle = greeting && profile ? `สวัสดี, ${profile.firstName}` : title;
	const { fontSize, bumpFontSize } = useSettingsStore();
	const [menuOpen, setMenuOpen] = useState(false);

	useEffect(() => {
		if (!menuOpen) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") setMenuOpen(false);
		};

		window.addEventListener("keydown", onKey);

		return () => window.removeEventListener("keydown", onKey);
	}, [menuOpen]);

	return (
		<div className="relative z-1100 shrink-0">
			{menuOpen && (
				<div
					aria-hidden="true"
					className="fixed inset-0 bg-black/40 backdrop-blur-sm"
					onClick={() => setMenuOpen(false)}
				/>
			)}
			<Clay
				as="header"
				className="bg-surface px-4 pt-[calc(env(safe-area-inset-top)+0.75rem)] pb-4 tablet:px-8 tablet:pb-5"
				corners={[0, 0, HEADER_RADIUS, HEADER_RADIUS]}
				level="raised-1"
				slotClassName="relative"
			>
				<div className="mb-3 flex items-center justify-between gap-2">
					<div className="flex min-w-0 items-center gap-2">
						<img
							alt=""
							className="size-9 shrink-0 rounded-clay-xs object-cover"
							src={appLogo}
						/>
						<div className="truncate text-sm font-bold text-ink">Sukhothaicare</div>
					</div>
					<div className="flex shrink-0 items-center gap-1.5">
						<SyncStatus />
						<IconButton
							icon={<Bell size={20} />}
							label="การแจ้งเตือน"
							size="md"
							variant="secondary"
						/>
						<IconButton
							aria-expanded={menuOpen}
							icon={menuOpen ? <X size={20} /> : <Menu size={20} />}
							label={menuOpen ? "ปิดเมนู" : "เปิดเมนู"}
							size="md"
							onClick={() => setMenuOpen((open) => !open)}
						/>
					</div>
				</div>
				<div className="min-w-0">
					<div className="text-[1.25rem] leading-tight font-bold tracking-tight break-words text-ink">
						{displayTitle}
					</div>
					{subtitle && (
						<div className="mt-0.5 text-[0.78125rem] break-words text-ink-2">
							{subtitle}
						</div>
					)}
				</div>
			</Clay>
			{menuOpen && (
				<div className="absolute top-full right-0 left-0 px-3 pt-2 tablet:left-auto tablet:w-md tablet:px-8">
					<Clay className="flex flex-col gap-1.5 p-1.5" level="floating" radius="md">
						<div className="flex min-h-14 items-center justify-between gap-2 rounded-clay-sm bg-well p-2 pl-4 [corner-shape:squircle]">
							<div className="flex min-w-0 items-center gap-2 text-ink-2">
								<UserRound className="shrink-0" size={20} />
								<span className="truncate text-base font-medium">
									{profile
										? `${profile.firstName} ${profile.lastName}`
										: "ผู้ใช้งาน"}
								</span>
							</div>
							<RoleBadge />
						</div>
						<div className="flex min-h-14 items-center justify-between gap-2 rounded-clay-sm bg-well p-2 pl-4 [corner-shape:squircle]">
							<div className="flex shrink-0 items-center gap-2 text-ink-2">
								<Type size={20} />
								<span className="text-base font-medium whitespace-nowrap">
									ขนาดตัวอักษร
								</span>
							</div>
							<FontSizeControl
								max={140}
								min={80}
								step={10}
								value={fontSize}
								onChange={(next) => bumpFontSize(next > fontSize ? 10 : -10)}
							/>
						</div>
					</Clay>
				</div>
			)}
		</div>
	);
}
