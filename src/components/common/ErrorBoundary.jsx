import { Component } from 'react'
import { AlertTriangle, Home, RotateCcw } from 'lucide-react'
import { ROUTES } from '../../constants/app.js'
import { handleAppError } from '../../services/errors/errorHandler.js'
import { PrimaryButton } from '../ui/PrimaryButton.jsx'
import { SecondaryButton } from '../ui/SecondaryButton.jsx'

/**
 * Reusable React Error Boundary that isolates rendering crashes, logs sanitized
 * diagnostics, and provides safe Retry and Return-to-App actions.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, normalizedError: null }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    const normalized = handleAppError(error, {
      feature: this.props.feature || 'ui',
      operation: 'render',
      extra: {
        componentStack: errorInfo?.componentStack?.slice(0, 300),
      },
    })
    this.setState({ normalizedError: normalized })
  }

  handleRetry = () => {
    this.setState({ hasError: false, normalizedError: null })
    this.props.onReset?.()
  }

  handleGoHome = () => {
    this.setState({ hasError: false, normalizedError: null })
    if (typeof window !== 'undefined') {
      window.location.assign(ROUTES.TASKS)
    }
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children
    }

    const refId = this.state.normalizedError?.id
    const message =
      this.props.fallbackMessage ||
      this.state.normalizedError?.message ||
      'Something unexpected happened while displaying this section.'

    return (
      <div
        role="alert"
        className="mx-auto my-8 max-w-lg rounded-2xl border border-error/30 bg-bg-card p-6 text-center shadow-lg"
      >
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-error/15 text-error">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="text-base font-semibold text-text-primary">
          {this.props.fallbackTitle || 'Unable to display this section'}
        </h2>
        <p className="mt-1.5 text-sm text-text-secondary">{message}</p>
        {refId && (
          <p className="mt-2 font-mono text-[11px] text-text-muted">
            Error Reference: {refId}
          </p>
        )}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <PrimaryButton size="sm" leftIcon={RotateCcw} onClick={this.handleRetry}>
            Try Again
          </PrimaryButton>
          <SecondaryButton size="sm" leftIcon={Home} onClick={this.handleGoHome}>
            Return to My Tasks
          </SecondaryButton>
        </div>
      </div>
    )
  }
}
