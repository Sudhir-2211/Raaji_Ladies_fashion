export function AnnouncementBar({ text }: { text: string }) {
  if (!text) return null;
  return (
    <div className="bg-wine px-4 py-1.5 text-center text-[10px] leading-snug font-medium tracking-wide text-balance text-white uppercase sm:text-xs sm:tracking-wider">
      {text}
    </div>
  );
}
