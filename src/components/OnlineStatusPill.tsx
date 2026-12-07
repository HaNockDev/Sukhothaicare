import { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db, trySyncPendingHouseholds } from "../lib/db";

/**
 * Item 10: "ควรมีสถานะบอกว่าตอนนี้เชื่อมต่อ Internet ได้หรือไหม และหากต่อ
 * ได้ควรจะส่งข้อมูลเลย". Shows a small online/offline pill, and when it's
 * online and there's unsynced data, actively syncs and shows progress
 * instead of just waiting for the next 'online' browser event.
 *
 * App.tsx already calls trySyncPendingHouseholds() on load and on the
 * 'online' event — that covers "just came back online". This component
 * additionally re-checks periodically while online, so data saved *while
 * already connected* (no online/offline transition to trigger off of)
 * still goes out promptly instead of sitting until the next reload.
 */
export function OnlineStatusPill() {
  const [online, setOnline] = useState(navigator.onLine);
  const [syncing, setSyncing] = useState(false);
  const unsyncedCount = useLiveQuery(
    () => db.households.filter((h) => h.syncMeta.syncedAt === null).count(),
    []
  ) ?? 0;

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
    if (!online || unsyncedCount === 0) return;
    let cancelled = false;
    setSyncing(true);
    trySyncPendingHouseholds().finally(() => {
      if (!cancelled) setSyncing(false);
    });
    return () => {
      cancelled = true;
    };
    // Re-run whenever we come online or the pending count changes (e.g. a
    // new household was just saved while already online).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online, unsyncedCount]);

  const label = !online
    ? "ออฟไลน์"
    : syncing
    ? "กำลังส่งข้อมูล..."
    : unsyncedCount > 0
    ? `ออนไลน์ · รอส่ง ${unsyncedCount}`
    : "ออนไลน์";

  const dotClass = !online ? "bg-ink-400" : syncing || unsyncedCount > 0 ? "bg-pending-text" : "bg-success";

  return (
    <div className="flex items-center gap-1.5 flex-shrink-0 bg-ink-50 border border-ink-100 rounded-full px-2 py-1">
      <span className={`w-[7px] h-[7px] rounded-full flex-shrink-0 ${dotClass}`} />
      <span className="text-[10px] font-semibold text-ink-600 whitespace-nowrap">{label}</span>
    </div>
  );
}
