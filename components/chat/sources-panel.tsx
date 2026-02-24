"use client"
import { X, Play, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { VideoSource } from "@/lib/types"

interface SourcesPanelProps {
  sources: VideoSource[]
  hoveredCitation: number | null
  onClose: () => void
  onSourceHover?: (citationNumber: number | null) => void
}

export function SourcesPanel({ sources, hoveredCitation, onClose, onSourceHover }: SourcesPanelProps) {
  return (
    <>
      {/* Desktop Panel */}
      <aside className="hidden lg:flex w-[400px] flex-col border-l bg-muted/30">
        <div className="flex items-center justify-between border-b bg-background px-4 py-3">
          <h2 className="text-lg font-semibold">Sources ({sources.length})</h2>
          <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
            <X className="h-4 w-4" />
            <span className="sr-only">Close sources panel</span>
          </Button>
        </div>
        <ScrollArea className="flex-1">
          <div className="space-y-3 p-4">
            {sources.map((source) => (
              <div
                key={source.id}
                onMouseEnter={() => onSourceHover?.(source.citationNumber)}
                onMouseLeave={() => onSourceHover?.(null)}
                className={`group rounded-lg border bg-card p-3 transition-all ${
                  hoveredCitation === source.citationNumber
                    ? "ring-2 ring-sparq shadow-md"
                    : "hover:shadow-md hover:border-sparq/30"
                }`}
              >
                {/* Citation Number Badge */}
                <div className="mb-2 flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded bg-sparq/10 text-xs font-medium text-sparq">
                    {source.citationNumber}
                  </div>
                  <span className="text-xs text-muted-foreground">{source.publishDate}</span>
                </div>

                {/* Thumbnail */}
                <div className="relative mb-3 overflow-hidden rounded">
                  <img
                    src={source.thumbnailUrl || "/placeholder.svg"}
                    alt={source.videoTitle}
                    className="aspect-video w-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity group-hover:opacity-100">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90">
                      <Play className="h-5 w-5 text-sparq" />
                    </div>
                  </div>
                </div>

                {/* Video Info */}
                <div className="space-y-2">
                  <h3 className="line-clamp-2 text-sm font-medium leading-tight">{source.videoTitle}</h3>
                  <p className="text-xs text-muted-foreground">{source.channelName}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Timestamp: {source.timestamp}</span>
                    {source.viewCount && (
                      <span className="text-xs text-muted-foreground">{source.viewCount.toLocaleString()} views</span>
                    )}
                  </div>

                  {/* Watch Button */}
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="w-full gap-2 bg-transparent hover:bg-sparq/5 hover:border-sparq"
                  >
                    <a href={source.youtubeUrl} target="_blank" rel="noopener noreferrer">
                      <Play className="h-3 w-3" />
                      Watch at {source.timestamp}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </aside>

      {/* Mobile Overlay */}
      <div className="fixed inset-0 z-50 bg-background lg:hidden">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="text-lg font-semibold">Sources ({sources.length})</h2>
            <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
              <X className="h-4 w-4" />
              <span className="sr-only">Close sources</span>
            </Button>
          </div>
          <ScrollArea className="flex-1">
            <div className="space-y-3 p-4">
              {sources.map((source) => (
                <div key={source.id} className="rounded-lg border bg-card p-3">
                  <div className="mb-2 flex items-center gap-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded bg-sparq/10 text-xs font-medium text-sparq">
                      {source.citationNumber}
                    </div>
                    <span className="text-xs text-muted-foreground">{source.publishDate}</span>
                  </div>

                  <div className="relative mb-3 overflow-hidden rounded">
                    <img
                      src={source.thumbnailUrl || "/placeholder.svg"}
                      alt={source.videoTitle}
                      className="aspect-video w-full object-cover"
                    />
                  </div>

                  <div className="space-y-2">
                    <h3 className="line-clamp-2 text-sm font-medium leading-tight">{source.videoTitle}</h3>
                    <p className="text-xs text-muted-foreground">{source.channelName}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Timestamp: {source.timestamp}</span>
                      {source.viewCount && (
                        <span className="text-xs text-muted-foreground">{source.viewCount.toLocaleString()} views</span>
                      )}
                    </div>

                    <Button asChild variant="outline" size="sm" className="w-full gap-2 bg-transparent">
                      <a href={source.youtubeUrl} target="_blank" rel="noopener noreferrer">
                        <Play className="h-3 w-3" />
                        Watch at {source.timestamp}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      </div>
    </>
  )
}
