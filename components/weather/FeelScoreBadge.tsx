import { Badge } from '@filipgadzo1/tessera'
import { computeFeelScore } from '@/lib/weather/feel-score'

interface FeelScoreBadgeProps {
  feelsLikeC: number
  humidity: number
  windSpeed: number
}

export function FeelScoreBadge({ feelsLikeC, humidity, windSpeed }: FeelScoreBadgeProps) {
  if (!Number.isFinite(feelsLikeC) || !Number.isFinite(humidity) || !Number.isFinite(windSpeed)) return null

  const score = computeFeelScore({ feelsLikeC, humidity, windSpeed })

  return (
    <div className="mt-2 inline-flex items-center gap-2">
      <Badge className={`h-auto rounded-full px-2.5 py-1 font-semibold ${score.bgColor} ${score.color}`}>
        {score.label}
      </Badge>
      <span className="text-white/60 text-xs">{score.tip}</span>
    </div>
  )
}
