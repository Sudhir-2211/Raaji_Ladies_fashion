import Image from 'next/image';
import { twMerge } from 'tailwind-merge';

export function BrandMark({ className }: { className?: string }) {
  return (
    <Image
      src="/images/logo/raaji-emblem.webp"
      alt=""
      width={128}
      height={128}
      className={twMerge('size-11 shrink-0 rounded-full object-cover ring-1 ring-gold/50 sm:size-12', className)}
    />
  );
}
