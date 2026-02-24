"use client"
import { ChevronDown } from "lucide-react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import type { VideoSource } from "@/lib/types"
import * as React from "react"

const YouTubeIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 159 110" fill="none">
    <path
      d="M154 17.5c-1.82-6.73-7.07-12-13.8-13.8C128.2 0 79 0 0 0S29.8 0 17.8 3.7C11.07 5.52 5.82 10.77 4 17.5 0 29.5 0 55 0 55s0 25.5 4 37.5c1.82 6.73 7.07 12 13.8 13.8C29.8 110 79 110 79 110s49.2 0 61.2-3.7c6.73-1.8 11.98-7.07 13.8-13.8C158 80.5 158 55 158 55s0-25.5-4-37.5z"
      fill="#FF0000"
    />
    <path d="M63.5 78.7L104.2 55 63.5 31.3v47.4z" fill="#FFF" />
  </svg>
)

interface CitationModalProps {
  sources: VideoSource[]
  allSources?: VideoSource[]
  onClose: () => void
}

export function CitationModal({ sources, allSources = [], onClose }: CitationModalProps) {
  const [expandedSources, setExpandedSources] = React.useState<Set<string>>(new Set())

  const toggleSource = (id: string) => {
    setExpandedSources((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const relevantSources = allSources.filter((source) => !sources.find((s) => s.id === source.id))

  const exampleTitles = [
    "The Everything Code - Macro Market Outlook 2024",
    "Global Liquidity and Market Cycles",
    "Inflation Expectations and Portfolio Strategy",
  ]

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col p-0 rounded-2xl bg-card">
        <div className="px-6 py-6 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Citations</h2>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {/* Featured Citation Card */}
          {sources.map((source, index) => {
            const isExpanded = expandedSources.has(source.id)
            const citationNumbers = [source.citationNumber]

            return (
              <div key={source.id}>
                <div className="flex gap-4 p-4 bg-muted rounded-xl">
                  {/* Thumbnail - LEFT SIDE */}
                  <div className="w-40 flex-shrink-0">
                    <div className="aspect-video rounded-lg overflow-hidden relative">
                      <img
                        src={source.thumbnailUrl || "/placeholder.svg"}
                        alt={source.videoTitle}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="bg-zinc-800/80 dark:bg-zinc-700/80 rounded-full p-2">
                          <YouTubeIcon className="h-5 w-5" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Content - RIGHT SIDE */}
                  <div className="flex-1">
                    <a
                      href={`https://youtube.com/watch?v=${source.videoId || ""}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-base font-semibold mb-2 link-subtle block"
                    >
                      {source.videoTitle}
                    </a>

                    <div className="flex items-center gap-2">
                      {citationNumbers.map((num) => (
                        <span
                          key={num}
                          className="bg-[#34268B] text-white rounded-md h-5 w-5 flex items-center justify-center text-xs font-semibold"
                        >
                          {num}
                        </span>
                      ))}
                      <div className="flex items-center gap-1.5 text-sm">
                        <YouTubeIcon className="h-3.5 w-3.5" />
                        <span className="text-red-600">YouTube</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}

          {/* Relevant Sources Section */}
          {relevantSources.length > 0 && (
            <>
              <div className="pt-2">
                <h4 className="text-base font-semibold mb-3 text-foreground">Relevant</h4>
              </div>
              {relevantSources.slice(0, 5).map((source, idx) => {
                const isExpanded = expandedSources.has(source.id)
                const displayTitle = source.videoTitle || exampleTitles[idx % exampleTitles.length]

                return (
                  <div key={source.id} className="space-y-2">
                    <div className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <YouTubeIcon className="h-5 w-5 shrink-0" />
                        <a
                          href={`https://youtube.com/watch?v=${source.videoId || ""}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm truncate text-left link-subtle"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {displayTitle}
                        </a>
                      </div>
                      <button onClick={() => toggleSource(source.id)} className="flex items-center gap-2 shrink-0">
                        <span className="text-sm text-muted-foreground">YouTube</span>
                        <ChevronDown
                          className={`h-4 w-4 text-muted-foreground transition-transform ${isExpanded ? "rotate-180" : ""}`}
                        />
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="pl-8 pb-2 bg-zinc-100 dark:bg-zinc-900 rounded-lg p-3">
                        <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-muted">
                          <img
                            src={source.thumbnailUrl || "/placeholder.svg"}
                            alt={displayTitle}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="bg-zinc-800/80 dark:bg-zinc-700/80 rounded-full p-3">
                              <YouTubeIcon className="h-6 w-6" />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
