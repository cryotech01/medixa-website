'use client';

import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/Button';

/** New recovery codes, shown once. They are never stored by the website. */
export function RecoveryCodes({ codes, onDone }: { codes: string[]; onDone: () => void }) {
  const [copied, setCopied] = useState<'yes' | 'failed'>();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  const text = codes.join('\n');
  const download = () => {
    const url = URL.createObjectURL(new Blob([`DOTMEDIXA recovery codes\n\n${text}\n`], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'dotmedixa-recovery-codes.txt';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="message-in space-y-5">
      <div>
        <h3 ref={heading} tabIndex={-1} className="text-lg font-semibold outline-none">
          Save your recovery codes now
        </h3>
        <p className="mt-2 text-muted">
          You will not see them again. Without your phone, a recovery code is the only way to sign in. Each one works
          once.
        </p>
      </div>
      <ul className="grid grid-cols-1 gap-x-6 gap-y-2 rounded-md border border-divider bg-surface-alt p-4 font-mono text-base min-[24rem]:grid-cols-2">
        {codes.map((code) => (
          <li key={code} className="whitespace-nowrap">
            {code}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={download}>
          Download
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            void navigator.clipboard.writeText(text).then(
              () => setCopied('yes'),
              () => setCopied('failed'),
            )
          }
        >
          Copy
        </Button>
        <Button onClick={onDone}>I have saved them</Button>
      </div>
      <p role="status" className="text-sm font-medium">
        {copied === 'yes' ? 'Copied.' : copied === 'failed' ? 'Copying did not work. Use Download instead.' : null}
      </p>
    </div>
  );
}
