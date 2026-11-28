import { PhotoBackdrop } from './PhotoBackdrop'

// Used by the landing page. The city page picks its own painting and night grade
// (see components/three/sky/backdrop.ts).
const BG: Record<string, { src: string; tint: string }> = {
  'clear-day': { src: '/backgrounds/bg-sunny', tint: 'rgba(14,74,110,0.35)' },
  'clear-night': { src: '/backgrounds/bg-night', tint: 'rgba(5,8,30,0.55)' },
}

/**
 * A painted background fixed behind the page. It is a separate fixed layer
 * rather than `background-attachment: fixed`, which forces a full repaint on
 * every scroll frame.
 */
export function WeatherBackground({ backgroundKey, children }: { backgroundKey: string; children: React.ReactNode }) {
  const bg = BG[backgroundKey] ?? BG['clear-night']
  return (
    <div className="relative min-h-screen">
      <PhotoBackdrop src={bg.src} tint={bg.tint} />
      <div className="relative z-10">{children}</div>
    </div>
  )
}
