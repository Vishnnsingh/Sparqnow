import { Sparkles, Loader2 } from "lucide-react"

interface LoadingStateProps {
  type: "thinking" | "streaming" | "loading"
  message?: string
}

export function LoadingState({ type, message }: LoadingStateProps) {
  switch (type) {
    case "thinking":
      return (
        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sparq/10">
            <Sparkles className="h-4 w-4 animate-pulse text-sparq" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium">Analyzing insights...</p>
            <div className="flex gap-1">
              <div className="h-1 w-1 rounded-full bg-sparq animate-pulse" style={{ animationDelay: "0ms" }} />
              <div className="h-1 w-1 rounded-full bg-sparq animate-pulse" style={{ animationDelay: "150ms" }} />
              <div className="h-1 w-1 rounded-full bg-sparq animate-pulse" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
        </div>
      )

    case "streaming":
      return (
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sparq/10">
            <Sparkles className="h-4 w-4 text-sparq" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-4 w-full animate-pulse rounded bg-muted" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
          </div>
        </div>
      )

    case "loading":
      return (
        <div className="flex items-center justify-center py-8">
          <div className="flex items-center gap-3 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin text-sparq" />
            <p className="text-sm">{message || "Loading..."}</p>
          </div>
        </div>
      )

    default:
      return null
  }
}
