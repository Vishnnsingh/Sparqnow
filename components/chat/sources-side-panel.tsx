"use client"

import * as React from "react"
import { X, Play, MoreVertical, Clock, ListChecks, BotMessageSquare, MonitorPlay, Bookmark, ChevronDown, ChevronUp, Link2, Mail, Send, CircleHelp } from "lucide-react"
import { DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Source } from "@/lib/types"

interface SourcesSidePanelProps {
  isOpen: boolean
  onClose: () => void
  sources: Source[]
}

export function SourcesSidePanel({ isOpen, onClose, sources }: SourcesSidePanelProps) {
  const [showAll, setShowAll] = React.useState(false)
  const [expandedSources, setExpandedSources] = React.useState<Set<string>>(new Set())
  
  const displayedSources = showAll ? sources : sources.slice(0, 3)
  
  const toggleExpanded = (sourceId: string) => {
    setExpandedSources(prev => {
      const next = new Set(prev)
      if (next.has(sourceId)) {
        next.delete(sourceId)
      } else {
        next.add(sourceId)
      }
      return next
    })
  }
  
  // Close on escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    if (isOpen) {
      document.addEventListener("keydown", handleEscape)
      return () => document.removeEventListener("keydown", handleEscape)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  // Format date for display
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  }

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/20 z-40"
        onClick={onClose}
      />
      
      {/* Side Panel */}
      <div className="fixed right-0 top-0 h-full w-full max-w-lg bg-card border-l border-border shadow-xl z-50 flex flex-col animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            {/* Overlapping source icons */}
            <div className="flex -space-x-2">
              {sources.slice(0, 3).map((source, i) => (
                <div 
                  key={source.id}
                  className="h-6 w-6 rounded-full bg-red-600 flex items-center justify-center text-white text-xs font-bold border-2 border-card"
                  style={{ zIndex: 3 - i }}
                >
                  <Play className="h-3 w-3 fill-current" />
                </div>
              ))}
            </div>
            <span className="text-sm font-medium text-foreground">
              {sources.length} sources
            </span>
            <TooltipProvider delayDuration={0}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="text-muted-foreground hover:text-foreground transition-colors">
                    <CircleHelp className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="max-w-xs text-xs leading-relaxed">
                  This response was generated with the help of AI. It&apos;s supported by info from across the web and SPARQNOW&apos;s Knowledge Graph, a collection of info about experts and thought leaders. Generative AI is a work in progress and info quality may vary. For help evaluating content, you can visit the provided links.
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8 rounded-full"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Sources List */}
        <div className="flex-1 overflow-y-auto">
          {displayedSources.map((source) => (
            <div key={source.id} className="border-b border-border">
              <div className="flex gap-4 p-4 hover:bg-muted/50 transition-colors">
              {/* Thumbnail - wider */}
              <div className="relative flex-shrink-0 w-36 h-24 rounded-lg overflow-hidden bg-muted group">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full h-full"
                >
                  <img
                    src={source.thumbnail || "/placeholder.svg"}
                    alt={source.title}
                    className="w-full h-full object-cover"
                  />
                </a>
                {/* Duration badge */}
                {source.duration && (
                  <div className="absolute bottom-1.5 left-1.5 bg-black/80 text-white text-[10px] px-1.5 py-0.5 rounded flex items-center gap-0.5 z-10">
                    {source.duration}
                  </div>
                )}
                {/* Read time badge */}
                {source.readTime && (
                  <div className="absolute bottom-1.5 right-1.5 bg-[#B8307D] text-white text-[10px] px-1.5 py-0.5 rounded-full flex items-center gap-1 z-10">
                    <Clock className="h-2.5 w-2.5" />
                    {source.readTime} min read
                  </div>
                )}
                
                {/* Hover menu overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                  <TooltipProvider delayDuration={0}>
                    <div className="flex items-center gap-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button 
                            className="h-7 w-7 rounded-full bg-[#B8307D] text-white hover:bg-[#9a2968] flex items-center justify-center transition-colors"
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                          >
                            <ListChecks className="h-3.5 w-3.5" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-xs">
                          AI Summary
                        </TooltipContent>
                      </Tooltip>
                      
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button 
                            className="h-7 w-7 rounded-full bg-white hover:bg-sparq hover:text-white text-foreground flex items-center justify-center transition-colors"
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                          >
                            <BotMessageSquare className="h-3.5 w-3.5" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-xs">
                          Ask AI
                        </TooltipContent>
                      </Tooltip>
                      
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <a 
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="h-7 w-7 rounded-full bg-white hover:bg-sparq hover:text-white text-foreground flex items-center justify-center transition-colors"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MonitorPlay className="h-3.5 w-3.5" />
                          </a>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-xs">
                          Watch
                        </TooltipContent>
                      </Tooltip>
                      
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button 
                            className="h-7 w-7 rounded-full bg-white hover:bg-sparq hover:text-white text-foreground flex items-center justify-center transition-colors"
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                          >
                            <Bookmark className="h-3.5 w-3.5" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-xs">
                          Save
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </TooltipProvider>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                {/* Title - smaller, primary brand color */}
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <h3 className="text-xs font-medium text-sparq line-clamp-2 mb-0.5 hover:text-sparq/80 transition-colors">
                    {source.title}
                  </h3>
                </a>
                
                {/* Channel and date - smaller */}
                <div className="flex items-center gap-1 mb-1.5">
                  <div className="h-3 w-3 rounded-full bg-red-600 flex items-center justify-center flex-shrink-0">
                    <Play className="h-1.5 w-1.5 text-white fill-current" />
                  </div>
                  <span className="text-[10px] text-muted-foreground">
                    {source.channelName || source.expert.name}
                  </span>
                  <span className="text-[10px] text-muted-foreground">•</span>
                  <span className="text-[10px] text-muted-foreground">
                    {formatDate(source.date)}
                  </span>
                </div>

                {/* Pills - smaller, solid colors */}
                <div className="flex flex-wrap items-center gap-0.5">
                  {/* Citation numbers - grey circular balls */}
                  <div className="flex items-center gap-0.5 mr-1">
                    {(source.citationNumbers || [source.citationNumber]).map((num) => (
                      <span 
                        key={num}
                        className="h-4 w-4 rounded-full bg-slate-400 dark:bg-slate-500 text-white text-[9px] font-semibold flex items-center justify-center"
                      >
                        {num}
                      </span>
                    ))}
                  </div>
                  
                  {/* Speakers - Solid Teal */}
                  {source.speakers?.slice(0, 2).map((speaker) => (
                    <span
                      key={speaker}
                      className="px-1.5 py-px text-[9px] font-medium rounded-full bg-[#0D9488] text-white"
                    >
                      {speaker}
                    </span>
                  ))}
                  
                  {/* Categories - Solid Primary Purple */}
                  {source.categories?.slice(0, 1).map((category) => (
                    <span
                      key={category}
                      className="px-1.5 py-px text-[9px] font-medium rounded-full bg-sparq text-white"
                    >
                      {category}
                    </span>
                  ))}
                  
                  {/* Keywords - Neutral Gray with correct dark mode colors */}
                  {source.keywords?.slice(0, 2).map((keyword) => (
                    <span
                      key={keyword}
                      className="px-1.5 py-px text-[9px] font-medium rounded-full bg-[#F1F5F9] text-[#475569] border border-[#E2E8F0] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:border-[#334155]"
                    >
                      {keyword}
                    </span>
                  ))}
                  
                  {/* Overflow indicator */}
                  {((source.speakers?.length || 0) + (source.categories?.length || 0) + (source.keywords?.length || 0)) > 5 && (
                    <span className="px-1 py-px text-[9px] font-medium rounded-full bg-[#F1F5F9] text-[#475569] dark:bg-[#1E293B] dark:text-[#CBD5E1]">
                      +{(source.speakers?.length || 0) + (source.categories?.length || 0) + (source.keywords?.length || 0) - 5}
                    </span>
                  )}
                </div>
              </div>

              {/* Menu and Chevron column - aligned with thumbnail bottom */}
              <div className="flex flex-col justify-between flex-shrink-0 self-stretch">
                {/* Menu at top */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem className="gap-2">
                      <ListChecks className="h-4 w-4 text-sparq" />
                      View Summary
                    </DropdownMenuItem>
                    <DropdownMenuItem className="gap-2">
                      <BotMessageSquare className="h-4 w-4 text-sparq" />
                      Ask AI
                    </DropdownMenuItem>
                    <DropdownMenuItem className="gap-2">
                      <Bookmark className="h-4 w-4 text-sparq" />
                      Save
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="gap-2">
                      <Link2 className="h-4 w-4 text-sparq" />
                      Copy Link
                    </DropdownMenuItem>
                    <DropdownMenuItem className="gap-2">
                      <Mail className="h-4 w-4 text-sparq" />
                      Share via Email
                    </DropdownMenuItem>
                    <DropdownMenuItem className="gap-2">
                      <Send className="h-4 w-4 text-sparq" />
                      Send as Message
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="gap-2">
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="#0A66C2">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                      </svg>
                      Share to LinkedIn
                    </DropdownMenuItem>
                    <DropdownMenuItem className="gap-2">
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                      </svg>
                      Share to X
                    </DropdownMenuItem>
                    <DropdownMenuItem className="gap-2">
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="#1185FE">
                        <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489-.061-.525-.099-1.334.021-1.91.109-.524.707-3.006.707-3.006s-.18-.362-.18-.896c0-.838.486-1.464 1.09-1.464.514 0 .762.386.762.849 0 .517-.33 1.29-.5 2.007-.142.6.301 1.09.893 1.09 1.073 0 1.898-1.132 1.898-2.766 0-1.447-1.04-2.458-2.526-2.458-1.72 0-2.73 1.29-2.73 2.623 0 .519.2.876.45 1.156.126.149.144.209.098.38l-.133.547c-.042.176-.175.24-.323.175-1.04-.424-1.533-1.564-1.533-2.822 0-2.303 1.934-5.08 5.746-5.08 3.065 0 5.083 2.219 5.083 4.597 0 3.139-1.745 5.49-4.318 5.49-.865 0-1.679-.468-1.957-.998l-.532 2.088c-.192.738-.566 1.476-.896 2.053A9.963 9.963 0 0 0 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2z"/>
                      </svg>
                      Share to BlueSky
                    </DropdownMenuItem>
                    <DropdownMenuItem className="gap-2">
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="#25D366">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                      </svg>
                      Share to WhatsApp
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                
                {/* Chevron at bottom - aligned with thumbnail bottom */}
                {source.citations && source.citations.length > 0 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-foreground"
                    onClick={() => toggleExpanded(source.id)}
                  >
                    {expandedSources.has(source.id) ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </Button>
                )}
              </div>
            </div>
            
            {/* Expanded Citations Section */}
            {expandedSources.has(source.id) && source.citations && source.citations.length > 0 && (
              <div className="px-4 pb-4 bg-muted/30">
                <div className="space-y-2">
                  {source.citations.map((citation) => (
                    <p key={citation.citationNumber} className="text-xs text-foreground/80 leading-relaxed">
                      <span className="inline-flex items-center justify-center h-4 w-4 rounded-full bg-slate-400 dark:bg-slate-500 text-white text-[9px] font-semibold mr-1 align-middle">
                        {citation.citationNumber}
                      </span>
                      <span className="inline-block px-1.5 py-px text-[9px] font-medium rounded-full bg-[#0D9488] text-white mr-1 align-middle">
                        {citation.speaker}
                      </span>
                      &quot;{citation.quote}&quot;{" "}
                      <a
                        href={`${source.url}&t=${citation.timestampSeconds}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sparq hover:text-sparq/80 font-medium"
                      >
                        [{citation.timestamp}]
                      </a>
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>
          ))}
        </div>

        {/* Show All Button */}
        {!showAll && sources.length > 3 && (
          <div className="p-4 border-t border-border">
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => setShowAll(true)}
            >
              Show all
            </Button>
          </div>
        )}
      </div>
    </>
  )
}
