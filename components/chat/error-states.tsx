"use client"

import { AlertCircle, WifiOff, Clock, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface ErrorStateProps {
  type: "no-results" | "limited-coverage" | "expert-unavailable" | "system-error" | "network-error" | "rate-limit"
  expertName?: string
  onRetry?: () => void
  onClearFilters?: () => void
}

export function ErrorState({ type, expertName, onRetry, onClearFilters }: ErrorStateProps) {
  switch (type) {
    case "no-results":
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">No Results Found</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              We couldn't find any relevant information for your query. Try rephrasing your question or adjusting your
              filters.
            </p>
          </div>
          {onClearFilters && (
            <Button variant="outline" onClick={onClearFilters} className="bg-transparent">
              Clear Filters
            </Button>
          )}
        </div>
      )

    case "limited-coverage":
      return (
        <Alert variant="default" className="border-amber-500/50 bg-amber-500/10">
          <AlertCircle className="h-4 w-4 text-amber-500" />
          <AlertTitle>Limited Coverage</AlertTitle>
          <AlertDescription>
            We have fewer than 5 videos or 3 experts covering this topic. Results may be less comprehensive than usual.
          </AlertDescription>
        </Alert>
      )

    case "expert-unavailable":
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <AlertCircle className="h-8 w-8 text-muted-foreground" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Expert Not Available</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              {expertName ? (
                <>
                  <span className="font-medium">{expertName}</span> is not currently available for chat. This expert may
                  have limited content in our database.
                </>
              ) : (
                "This expert is not currently available for chat."
              )}
            </p>
          </div>
          <Button variant="outline" onClick={() => (window.location.href = "/chat")} className="bg-transparent">
            Try Another Expert
          </Button>
        </div>
      )

    case "system-error":
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
            <AlertCircle className="h-8 w-8 text-destructive" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Something Went Wrong</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              We encountered an error processing your request. Please try again in a moment.
            </p>
          </div>
          {onRetry && (
            <Button onClick={onRetry} className="bg-sparq hover:bg-sparq/90">
              Try Again
            </Button>
          )}
        </div>
      )

    case "network-error":
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <WifiOff className="h-8 w-8 text-muted-foreground" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Connection Lost</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Please check your internet connection and try again.
            </p>
          </div>
          {onRetry && (
            <Button onClick={onRetry} variant="outline" className="bg-transparent">
              Retry
            </Button>
          )}
        </div>
      )

    case "rate-limit":
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/10">
            <Clock className="h-8 w-8 text-amber-500" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Rate Limit Exceeded</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              You've made too many requests. Please wait a moment before trying again.
            </p>
          </div>
          <p className="text-xs text-muted-foreground">Upgrade to Pro for unlimited requests</p>
        </div>
      )

    default:
      return null
  }
}
