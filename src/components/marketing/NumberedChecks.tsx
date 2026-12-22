/** A numbered list of checks as white cards (UI brief §7): the organization checks on two pages. */
export function NumberedChecks({ checks }: { checks: readonly string[] }) {
  return (
    <ol className="space-y-3" data-reveal-stagger>
      {checks.map((check, index) => (
        <li key={check} className="flex items-center gap-4 rounded-xl border border-divider bg-surface p-5">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary"
          >
            {String(index + 1).padStart(2, '0')}
          </span>
          {check}
        </li>
      ))}
    </ol>
  );
}
