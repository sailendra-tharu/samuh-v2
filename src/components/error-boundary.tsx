import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/button";

type ErrorBoundaryProps = { children: ReactNode };
type ErrorBoundaryState = { hasError: boolean };

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Application render error:", error, errorInfo.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="grid min-h-svh place-items-center bg-slate-50 px-4 py-10">
          <section
            role="alert"
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"
          >
            <h1 className="text-xl font-semibold text-slate-900">Something went wrong</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              The page encountered an unexpected error. Reload the page to try again.
            </p>
            <Button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 !bg-emerald-600 text-white hover:!bg-emerald-700"
            >
              Reload page
            </Button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
