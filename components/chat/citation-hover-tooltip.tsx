"use client"
import { useEffect, useRef } from "react"
import * as React from "react"
import type { VideoSource } from "@/lib/types"
import { Play, MoreVertical, ListChecks, MonitorPlay } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"

interface CitationHoverTooltipProps {
  source: VideoSource
  position: { x: number; y: number }
  onClose?: () => void
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function CitationHoverTooltip({ source, position, onClose }: CitationHoverTooltipProps) {
  const tooltipRef = useRef<HTMLDivElement>(null)
  const [adjustedPosition, setAdjustedPosition] = React.useState(position)

  // Calculate position to keep tooltip in viewport
  React.useEffect(() => {
    const tooltipWidth = 320 // w-80 = 320px
    const tooltipHeight = 300 // approximate height
    const padding = 16
    
    let adjustedX = position.x
    let adjustedY = position.y + 8 // 8px offset from citation
    
    // Check if tooltip would go off right edge
    if (adjustedX + tooltipWidth / 2 > window.innerWidth - padding) {
      adjustedX = window.innerWidth - tooltipWidth / 2 - padding
    }
    // Check if tooltip would go off left edge
    if (adjustedX - tooltipWidth / 2 < padding) {
      adjustedX = tooltipWidth / 2 + padding
    }
    
    // Check if tooltip would go off bottom edge
    if (adjustedY + tooltipHeight > window.innerHeight - padding) {
      adjustedY = position.y - tooltipHeight - 8 // Show above citation
    }
    
    setAdjustedPosition({ x: adjustedX, y: adjustedY })
  }, [position])

  useEffect(() => {
    const timer = setTimeout(() => {
      function handleClickOutside(event: MouseEvent) {
        const target = event.target as HTMLElement
        // Check if click is on a citation button
        if (target.closest("[data-citation]")) {
          return
        }
        // Check if click is outside tooltip
        if (tooltipRef.current && !tooltipRef.current.contains(target)) {
          onClose?.()
        }
      }

      document.addEventListener("click", handleClickOutside)
      return () => document.removeEventListener("click", handleClickOutside)
    }, 100)

    return () => clearTimeout(timer)
  }, [onClose])

  // Get expert info
  const expertName = source.expertName || "Expert"
  const expertCredentials = source.expertCredentials || "Industry Expert"
  const expertAvatar = source.expertAvatar || "/avatar.svg"
  const quote = source.quote || "This shows the excerpt or quote taken from the source video transcript."
  // Format timestamp as MM:SS (e.g., 08:45)
  const formatTimestamp = (ts: string | number) => {
    if (typeof ts === "number") {
      const minutes = Math.floor(ts / 60)
      const seconds = ts % 60
      return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
    }
    // If it's already a string, ensure it's in MM:SS format
    if (ts.includes(":")) {
      const parts = ts.split(":")
      if (parts.length === 2) {
        return `${String(Number.parseInt(parts[0])).padStart(2, "0")}:${String(Number.parseInt(parts[1])).padStart(2, "0")}`
      }
    }
    return ts || "00:00"
  }
  const timestamp = formatTimestamp(source.timestampSeconds || source.timestamp || "00:00")
  const channelName = source.channelName || "Channel"
  const date = source.date ? formatDate(source.date) : "Jan 1, 2024"

  return (
    <div
      ref={tooltipRef}
      className="fixed z-50 w-80 rounded-2xl border border-border bg-popover shadow-2xl"
      style={{
        left: `${adjustedPosition.x}px`,
        top: `${adjustedPosition.y}px`,
        transform: "translate(-50%, 0)",
      }}
    >
      {/* Expert header */}
      <div className="p-4 pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {/* Expert avatar with teal ring */}
            <div className="relative h-12 w-12 shrink-0">
              <div className="absolute inset-0 rounded-full ring-2 ring-[#0D9488]" />
              <img
                src={expertAvatar || "/avatar.svg"}
                alt={expertName}
                className="h-12 w-12 rounded-full object-cover"
                onError={(e) => {
                  // Fallback to avatar.svg if image fails to load
                  const target = e.target as HTMLImageElement
                  if (target.src !== "/avatar.svg") {
                    target.src = "/avatar.svg"
                  }
                }}
              />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-[#0D9488]">
                <span className="text-[#0D9488]">@</span>
                {expertName}
              </h3>
              <p className="text-xs  text-muted-foreground mt-0.5 line-clamp-1">{expertCredentials}</p>
            </div>
          </div>
          
          {/* Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem>View Profile</DropdownMenuItem>
              <DropdownMenuItem>Copy Quote</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Share</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      
      {/* Quote section */}
      <div className="px-4 pb-3">
        <div className="flex items-start gap-3">
          {/* Citation number circle */}
          <div className="shrink-0 h-8 w-8 rounded-full bg-[#90a1b9] flex items-center justify-center">
            <span className="text-sm font-semibold text-white">{source.citationNumber}</span>
          </div>
          <p className="text-sm text-foreground leading-relaxed flex-1">
            {quote}{" "}
            <a
              href={`https://youtube.com/watch?v=${source.videoId || ""}&t=${source.timestampSeconds || 0}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sparq hover:text-sparq/80 font-medium inline-block"
            >
              [{timestamp}]
            </a>
          </p>
        </div>
      </div>
      
      {/* Separator */}
      <div className="border-t border-border mx-4" />
      
      {/* Video info section */}
      <div className="px-4 py-3">
        <a
          href={`https://youtube.com/watch?v=${source.videoId || ""}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-sparq hover:text-sparq/80 line-clamp-2 block mb-2"
        >
          {source.videoTitle}
        </a>
        <div className="flex items-center gap-1.5">
          <div className="h-4 w-4 rounded-full bg-red-600 flex items-center justify-center shrink-0">
            <Play className="h-2 w-2 text-white fill-current" />
          </div>
          <span className="text-xs text-muted-foreground">{channelName}</span>
          <span className="text-xs text-muted-foreground">•</span>
          <span className="text-xs text-muted-foreground">{date}</span>
        </div>
      </div>
      
      {/* Action buttons */}
      <div className="px-3 pb-3 flex gap-2">
        <Button
          asChild
          size="sm"
          className="flex-1 bg-sparq hover:bg-sparq/90 text-white"
        >
          <a
            href={`https://youtube.com/watch?v=${source.videoId || ""}&t=${source.timestampSeconds || 0}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MonitorPlay className="h-4 w-4 mr-2" />
            Watch
          </a>
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="flex-1 bg-white dark:bg-background border-sparq text-sparq hover:bg-purple-50 dark:hover:bg-purple-950"
        >
          <ListChecks className="h-4 w-4 mr-2" />
          AI-Summary
        </Button>
      </div>
      
      {/* Speech bubble pointer */}
      <div 
        className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rotate-45 bg-popover border-l border-t border-border"
      />
    </div>
  )
}
