import { Badge, Card } from '@filipgadzo1/tessera'
import { getUvBand } from '@/lib/weather/uv-scale'

interface UvIndexCardProps {
  uvIndex: number | null | undefined
}

export function UvIndexCard({ uvIndex }: UvIndexCardProps) {
  if (uvIndex == null || uvIndex < 0) return null

  const rounded = Math.round(uvIndex)
  const band = getUvBand(rounded)

  return (
    <Card className="glass-card block p-4" style={{ backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}>
      <h2 className="text-white/70 text-sm font-medium uppercase tracking-wider mb-4">
        UV Index
      </h2>
      <div className="flex items-center gap-4">
        <div className="flex flex-col items-center">
          <span className={`text-5xl font-bold tabular-nums ${band.textClass}`}>
            {rounded}
          </span>
          <Badge className={`mt-2 h-auto rounded-full px-2 py-0.5 font-normal ${band.bgClass} ${band.textClass}`}>
            {band.label}
          </Badge>
        </div>
        <p className="text-white/80 text-sm leading-relaxed flex-1">
          {band.tip}
        </p>
      </div>
    </Card>
  )
}
