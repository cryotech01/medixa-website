'use client';

import clsx from 'clsx';
import Image from 'next/image';
import { useState } from 'react';

import type { User } from '@/lib/session/session';

/** The person's photo, or their initials. Photo links last 15 minutes: when one has expired, the initials show. */
export function Avatar({ user, size }: { user: User; size: 'sm' | 'lg' }) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const url = user.photo?.thumbnailUrl;
  const words = user.fullName.trim().split(/\s+/);
  const initials = [words[0], words.length > 1 ? words.at(-1) : undefined].map((word) => word?.[0] ?? '').join('');
  const pixels = size === 'sm' ? 40 : 96;
  return (
    <span
      aria-hidden="true"
      className={clsx(
        'grid shrink-0 place-items-center overflow-hidden rounded-full bg-primary-soft font-bold uppercase text-primary',
        size === 'sm' ? 'size-10 text-sm' : 'size-24 text-3xl',
      )}
    >
      {url && url !== failedUrl ? (
        <Image
          src={url}
          alt=""
          width={pixels}
          height={pixels}
          unoptimized
          onError={() => setFailedUrl(url)}
          className="size-full object-cover"
        />
      ) : (
        initials
      )}
    </span>
  );
}
