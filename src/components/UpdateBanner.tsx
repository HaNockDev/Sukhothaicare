export default function UpdateBanner({ onUpdate }: { onUpdate: () => void }) {
  return (
    <div
      role="status"
      className="fixed top-0 inset-x-0 z-50 flex items-center justify-between gap-3 bg-blue-600 px-4 pb-2 text-[14px] text-white"
      style={{ paddingTop: "calc(env(safe-area-inset-top) + 0.5rem)" }}
    >
      <span>มีเวอร์ชันใหม่</span>
      <button
        type="button"
        onClick={onUpdate}
        className="rounded-md bg-white px-3 py-1 text-[14px] font-semibold text-blue-700"
      >
        อัปเดต
      </button>
    </div>
  );
}
