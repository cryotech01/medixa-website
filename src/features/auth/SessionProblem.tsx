import { Button } from '@/components/ui/Button';
import { Step } from '@/components/ui/Step';
import { startSession } from '@/lib/session/session';

/** The API gave no answer, so we do not know who is signed in. */
export function SessionProblem() {
  return (
    <Step
      takeFocus
      title="We could not reach DOTMEDIXA"
      lead={
        <p>
          Check your internet connection. If it works, the problem is on our side: please try again in a few minutes.
        </p>
      }
    >
      <Button className="mt-8" onClick={() => void startSession()}>
        Try again
      </Button>
    </Step>
  );
}
