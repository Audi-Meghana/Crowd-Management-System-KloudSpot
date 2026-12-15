import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/ui/StateMessage'

export default function NotFoundPage() {
  return (
    <div style={{ display: 'grid', placeItems: 'center', minHeight: '60vh', gap: 12 }}>
      <EmptyState title="Page not found" message="The page you're looking for doesn't exist." />
      <Link to="/" style={{ color: 'var(--c-primary-600)', fontWeight: 500 }}>
        Back to Overview
      </Link>
    </div>
  )
}
