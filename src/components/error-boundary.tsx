import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Text } from '@/components/ui/text'
import { Button } from '@/components/ui/button'

type ErrorBoundaryProps = {
  children: ReactNode
}

type ErrorBoundaryState = {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    error: null,
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error:', error, info)
  }

  handleReload = () => window.location.reload()

  render() {
    if (this.state.hasError) {
      return (
        <main className="grid min-h-svh place-items-center bg-samuh-app-bg px-4">
          <section className="w-full max-w-md rounded-xl border border-samuh-border bg-white p-6 text-center shadow-sm">
            <Text as="h1" size="xl" weight="bold" className="text-samuh-navy">
              Something went wrong
            </Text>
            <Text size="sm" weight="regular" className="mt-2 text-samuh-muted">
              The application encountered an unexpected error.
            </Text>
            {import.meta.env.DEV && this.state.error && (
              <Text size="xs" weight="regular" className="mt-3 break-words text-samuh-error">
                {this.state.error.message}
              </Text>
            )}
            <Button className="mt-5 bg-samuh-green text-white hover:bg-samuh-green-dark" onClick={this.handleReload}>
              Reload page
            </Button>
          </section>
        </main>
      )
    }

    return this.props.children
  }
}
