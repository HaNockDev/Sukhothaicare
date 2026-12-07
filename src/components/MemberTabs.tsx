import { useDraftStore } from "../lib/store";

/**
 * Horizontal tab strip shown under the progress bar on every Member* step,
 * so a household with several vulnerable people can switch between them
 * without losing progress on the others ("สมาชิกคนที่ 1/2/3...").
 */
export function MemberTabs() {
  const { draft, activeMemberIndex, setActiveMemberIndex, addMember } = useDraftStore();

  return (
    <div className="flex-shrink-0 flex gap-2 px-4 pb-2.5 overflow-x-auto no-scrollbar tablet:px-8 tablet:justify-center">
      {draft.members.map((m, i) => (
        <button
          key={m.memberId}
          onClick={() => setActiveMemberIndex(i)}
          className={`flex-shrink-0 text-[12px] font-semibold rounded-full px-3 py-1.5 ${
            i === activeMemberIndex ? "bg-primary text-white" : "bg-ink-100 text-ink-500"
          }`}
        >
          {/* Always "สมาชิกคนที่ N", never the member's name: a long real name
              breaks this pill strip's layout, and the tab only needs to be
              enough to switch between people, not identify them by name. */}
          สมาชิกคนที่ {i + 1}
        </button>
      ))}
      <button
        onClick={addMember}
        className="flex-shrink-0 text-[12px] font-semibold rounded-full px-3 py-1.5 border border-dashed border-primary text-primary"
      >
        + เพิ่มคน
      </button>
    </div>
  );
}
