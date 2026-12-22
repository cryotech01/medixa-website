import type { Step } from '@/content/steps';

import { StepFlow } from './StepFlow';
import { StoryScreens } from './StoryScreens';

/**
 * The six steps with the matching product screen beside them on desktop (UI brief §3). As each step reaches the
 * middle of the screen, ScrollMotion sets `data-active` here and the phone shows that step. Phones show the steps
 * only.
 */
export function StepStory({ steps, detailed = false }: { steps: readonly Step[]; detailed?: boolean }) {
  return (
    <div
      data-step-story
      data-active="0"
      className="group/story grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16 xl:grid-cols-[minmax(0,1fr)_22rem]"
    >
      <StepFlow steps={steps} detailed={detailed} />
      <div aria-hidden="true" className="hidden lg:block">
        <div className="sticky top-28">
          <StoryScreens />
        </div>
      </div>
    </div>
  );
}
