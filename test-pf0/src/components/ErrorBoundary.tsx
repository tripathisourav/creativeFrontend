/* src/components/ErrorBoundary.tsx - Graceful WebGL fallback */
import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('ErrorBoundary caught:', error, errorInfo)
  }

  handleReset = (): void => {
    this.setState({ hasError: false })
  }

  render(): ReactNode {
    if (this.state.hasError) {
      const { fallback } = this.props
      return fallback ?? (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center text-[var(--muted-dark)]">
            <h3 className="text-2xl font-bold text-[var(--accent)]">Something went wrong</h3>
            <p className="mt-4 text-lg">
              An error occurred while rendering the WebGL content.
            </p>
            <button
              onClick={this.handleReset}
              className="mt-6 rounded px-6 py-2 transition-colors duration-300
                data-[theme=dark]:bg-[var(--accent)] data-[theme=dark]:text-white
                data-[theme=light]:bg-[var(--wireframe-slate)] data-[theme=light]:text-[var(--ink-light)]"
            >
              Try Again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}