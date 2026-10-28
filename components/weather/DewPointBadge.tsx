import { Badge } from '@filipgadzo1/tessera'
import { getDewPointComfort } from '@/lib/weather/dew-point'

interface DewPointBadgeProps {
  dewPointC: number | null
}

export function DewPointBadge({ dewPointC }: DewPointBadgeProps) {
  if (dewPointC === null || !Number.isFinite(dewPointC)) return null
  const comfort = getDewPointComfort(dewPointC)
  return (
    <Badge size="sm" className={`mt-1 h-auto rounded py-0.5 font-normal ${comfort.bgColor} ${comfort.color}`}>
      {comfort.label}
    </Badge>
  )
}
