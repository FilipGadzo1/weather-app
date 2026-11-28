import { preload } from 'react-dom'

/**
 * A full-screen painted background. The paintings ship as AVIF (~100 KB),
 * WebP and the original PNG (~2 MB); the browser takes the first format it
 * supports. The AVIF is preloaded so it arrives alongside the HTML rather
 * than after the CSS is parsed.
 *
 * `src` is the path without an extension, e.g. `/backgrounds/bg-night`.
 */
export function PhotoBackdrop({ src, filter = 'none', tint, className = 'fixed inset-0 -z-20' }: {
  src: string
  filter?: string
  tint?: string
  className?: string
}) {
  preload(`${src}.avif`, { as: 'image', type: 'image/avif', fetchPriority: 'high' })

  return (
    <>
      <div
        aria-hidden="true"
        className={className}
        style={{
          backgroundImage: photoImageSet(src),
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter,
        }}
      />
      {tint && <div aria-hidden="true" className={className.replace('-z-20', '-z-10')} style={{ background: tint }} />}
    </>
  )
}

export const photoImageSet = (src: string) =>
  `image-set(url("${src}.avif") type("image/avif"), url("${src}.webp") type("image/webp"), url("${src}.png") type("image/png"))`
