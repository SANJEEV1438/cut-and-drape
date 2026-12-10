export default function LocaleLoading() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-5 py-16 sm:px-6">
      <div className="h-6 w-32 rounded bg-[var(--bg-surface)]" />
      <div className="mt-4 h-12 w-2/3 rounded bg-[var(--bg-surface)]" />
      <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="aspect-[4/5] rounded-xl border border-[var(--border-gold)]/30 bg-[var(--bg-surface)]"
          />
        ))}
      </div>
    </div>
  );
}
