import { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";

import { countPendingHouseholds } from "@/lib/localData";
import { syncAll } from "@/lib/sync";

/**
 * Item 10: "ควรมีสถานะบอกว่าตอนนี้เชื่อมต่อ Internet ได้หรือไหม และหากต่อ
 * ได้ควรจะส่งข้อมูลเลย". Shows a small online/offline pill, and when it's
 * online and there's unsynced data, actively syncs and shows progress
 * instead of just waiting for the next 'online' browser event.
 *
 * App.tsx already calls syncAll() on load and on the
 * 'online' event — that covers "just came back online". This component
 * additionally re-checks periodically while online, so data saved *while
 * already connected* (no online/offline transition to trigger off of)
 * still goes out promptly instead of sitting until the next reload.
 */
export function OnlineStatusPill() {
  const [online, setOnline] = useState(navigator.onLine);
  const [syncing, setSyncing] = useState(false);
  // The household count the logout warning uses: unsynced households plus
  // households with a referenced photo not yet uploaded.
  const pendingCount = useLiveQuery(() => countPendingHouseholds(), []) ?? 0;

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);

    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);

    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  useEffect(() => {
    if (!online || pendingCount === 0) return;
    let cancelled = false;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync status flag set when the sync starts; behaviour kept as is
    setSyncing(true);
    syncAll().finally(() => {
      if (!cancelled) setSyncing(false);
    });

    return () => {
      cancelled = true;
    };
    // Re-run whenever we come online or the pending count changes (e.g. a
    // new household was just saved while already online).
  }, [online, pendingCount]);

  // Kept short on purpose: this pill lives in an already-tight header row
  // (logo + title + this + the A-/A+ control), so it can't afford a long
  // label — "รอส่ง N" used to be appended here and was one of the things
  // pushing narrow phones into a horizontal scrollbar. The pending count
  // still shows in the banner Main.tsx renders just below when it's > 0,
  // so nothing is lost by leaving it out of this pill.
  const label = !online ? "ออฟไลน์" : syncing ? "กำลังส่ง" : "ออนไลน์";
  const dotClass = !online ? "bg-ink-400" : syncing || pendingCount > 0 ? "bg-pending-text" : "bg-success";

  return (
    <div className="flex items-center gap-1 flex-shrink-0 bg-ink-50 border border-ink-100 rounded-full px-1.5 py-1">
      <span className={`w-[6px] h-[6px] rounded-full flex-shrink-0 ${dotClass}`} />
      <span className="text-[9.5px] font-semibold text-ink-600 whitespace-nowrap">{label}</span>
    </div>
  );
}
