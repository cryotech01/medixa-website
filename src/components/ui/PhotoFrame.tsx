import clsx from 'clsx';
import Image from 'next/image';

import type { Photo } from '@/content/media';

/**
 * A photo in a fixed 4:3 frame, so swapping a placeholder for the real photo never moves the layout. Lazy unless
 * `priority`. `sizes` tells the browser how wide it is shown.
 */
export function PhotoFrame({
  photo,
  sizes,
  priority = false,
  className,
}: {
  photo: Photo;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={clsx('relative aspect-[4/3] overflow-hidden rounded-lg bg-surface-alt', className)}>
      <Image
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        sizes={sizes}
        priority={priority}
        unoptimized
        data-parallax
        className="h-[110%] w-full -translate-y-[4%] object-cover"
      />
    </div>
  );
}
