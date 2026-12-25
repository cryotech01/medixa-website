import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { errorMessage } from '@/lib/api/errors';

/** What a list shows before its first answer: grey rows while it loads, or the problem and a way to try again. */
export function ListState({ error, onRetry }: { error: Error | null; onRetry: () => unknown }) {
  if (error) {
    return (
      <div className="space-y-4 p-5 sm:p-6">
        <Notice kind="error">{errorMessage(error)}</Notice>
        <Button variant="secondary" onClick={() => void onRetry()}>
          Try again
        </Button>
      </div>
    );
  }
  return (
    <div role="status" className="space-y-4 p-5 motion-safe:animate-pulse sm:p-6">
      <span className="sr-only">Loading…</span>
      <div aria-hidden="true" className="h-5 w-2/3 rounded-sm bg-surface-alt" />
      <div aria-hidden="true" className="h-5 w-1/2 rounded-sm bg-surface-alt" />
      <div aria-hidden="true" className="h-5 w-3/5 rounded-sm bg-surface-alt" />
    </div>
  );
}
