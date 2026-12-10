import type { BillChangeLog as BillChangeLogEntry } from '@/types/database';

export function BillChangeLog({ entries }: { entries: BillChangeLogEntry[] }) {
  if (entries.length === 0) return null;

  return (
    <section className="rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-5">
      <h3 className="font-display text-xl text-[var(--text-cream)]">Change Log</h3>
      <ul className="mt-3 space-y-2 text-xs text-[var(--text-muted)]">
        {entries.map((log) => (
          <li key={log.id} className="border-l-2 border-[var(--accent-gold)]/60 pl-3">
            <p className="text-[var(--text-cream)]">{log.summary}</p>
            <p className="text-[10px]">{new Date(log.created_at).toLocaleString('en-IN')}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
