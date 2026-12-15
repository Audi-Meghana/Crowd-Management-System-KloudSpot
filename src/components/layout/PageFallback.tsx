import { Skeleton } from '@/components/ui/Skeleton'

export function PageFallback() {
  return (
    <div style={{ display: 'grid', gap: 16 }} aria-busy="true" aria-label="Loading">
      <Skeleton width={180} height={28} />
      <Skeleton height={120} radius={14} />
      <Skeleton height={320} radius={14} />
    </div>
  )
}
