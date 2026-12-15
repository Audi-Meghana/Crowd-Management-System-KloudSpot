import { Component, type ReactNode } from 'react'
import { ErrorState } from './ui/StateMessage'

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
          <ErrorState error={new Error('An unexpected error occurred. Please reload the page.')} onRetry={() => window.location.reload()} />
        </div>
      )
    }
    return this.props.children
  }
}
