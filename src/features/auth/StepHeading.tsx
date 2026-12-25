'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * The page's one <h1>. When a step replaces another without a page load, `takeFocus` moves the focus here, so keyboard
 * and screen-reader users land at the start of the new step.
 */
export function StepHeading({ children, takeFocus = false }: { children: ReactNode; takeFocus?: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (takeFocus) heading.current?.focus();
  }, [takeFocus]);
  return (
    <h1 ref={heading} tabIndex={-1} className="text-[clamp(1.625rem,5vw,2.125rem)] font-bold outline-none">
      {children}
    </h1>
  );
}
