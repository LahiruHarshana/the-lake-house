const styles: Record<string, string> = {
  DRAFT: "bg-amber-50 text-amber-900",
  PUBLISHED: "bg-emerald-50 text-emerald-900",
  ARCHIVED: "bg-zinc-100 text-zinc-700",
  NEW: "bg-sky-50 text-sky-900",
  IN_PROGRESS: "bg-amber-50 text-amber-900",
  RESPONDED: "bg-emerald-50 text-emerald-900",
  CLOSED: "bg-zinc-100 text-zinc-700",
  SPAM: "bg-red-50 text-red-900",
};

export function StatusBadge({ value }: { value: string }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles[value] ?? "bg-zinc-100 text-zinc-700"}`}>
      {value.replaceAll("_", " ").toLowerCase()}
    </span>
  );
}