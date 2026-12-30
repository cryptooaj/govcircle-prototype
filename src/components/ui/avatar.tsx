import { getImageProps } from 'next/image';

const SIZES = {
  sm: { pixels: 32, className: 'size-8' },
  md: { pixels: 44, className: 'size-11' },
  lg: { pixels: 64, className: 'size-16' },
};

/** Decorative: the person's name is always written beside it. */
export function Avatar({ src, size = 'sm' }: { src: string; size?: keyof typeof SIZES }) {
  const { pixels, className } = SIZES[size];
  // `next/image` adds a style attribute, which the Content-Security-Policy blocks. This keeps the resizing only.
  const { srcSet, src: resizedSrc } = getImageProps({ src, alt: '', width: pixels, height: pixels }).props;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resizedSrc}
      srcSet={srcSet}
      alt=""
      width={pixels}
      height={pixels}
      loading="lazy"
      decoding="async"
      className={`shrink-0 rounded-full border border-border bg-surface object-cover ${className}`}
    />
  );
}
