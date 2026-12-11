// Rendered at the top of App's layout in normal flow (not fixed), so it
// pushes the screen down instead of covering its header.
export default function UpdateBanner({ onUpdate, onDismiss }: { onUpdate: () => void; onDismiss: () => void }) {
  return (
    <div
      className="flex-shrink-0 flex items-center justify-between gap-3 bg-blue-600 px-4 pb-2 text-[14px] text-white"
      role="status"
      style={{ paddingTop: "calc(env(safe-area-inset-top) + 0.5rem)" }}
    >
      <span>มีเวอร์ชันใหม่</span>
      <div className="flex items-center gap-2">
        <button className="rounded-md px-2 py-1 text-[14px] text-white/90" type="button" onClick={onDismiss}>
          ภายหลัง
        </button>
        <button
          className="rounded-md bg-white px-3 py-1 text-[14px] font-semibold text-blue-700"
          type="button"
          onClick={onUpdate}
        >
          อัปเดต
        </button>
      </div>
    </div>
  );
}
