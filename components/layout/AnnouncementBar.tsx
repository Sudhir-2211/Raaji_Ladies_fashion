export function AnnouncementBar({ text }: { text: string }) {
  if (!text) return null;
  return (
    <div className="truncate bg-wine px-4 py-1.5 text-center text-[11px] font-medium uppercase tracking-wider text-white sm:text-xs">
      {text}
    </div>
  );
}
