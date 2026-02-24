"use client"

import * as React from "react"
import ReactMarkdown from "react-markdown"
import { User } from "lucide-react"
import { CitationHoverTooltip } from "@/components/chat/citation-hover-tooltip"
import { SourceCountBadge } from "@/components/chat/source-count-badge"
import type { ChatMessage } from "@/lib/types"

interface ChatMessageItemProps {
  message: ChatMessage
  onCitationClick?: (citationNumber: number) => void
  hoveredCitation?: number | null
  onCitationHover?: (citationNumber: number | null) => void
}

// Helper function to parse citations in text and return parts
function parseCitationsInText(
  text: string,
  onCitationClick?: (num: number) => void,
  onCitationHover?: (num: number | null) => void,
  handleCitationMouseEnter?: (num: number, e: React.MouseEvent) => void,
  handleCitationMouseLeave?: () => void,
  hoveredCitation?: number | null
): React.ReactNode[] {
  // Safety check
  if (!text || typeof text !== "string") {
    return [<span key={0}>{String(text || "")}</span>]
  }
  
  const parts: Array<{ type: "text" | "citation"; value: string; num: number }> = []
  let lastIndex = 0
  
  // Match all citation patterns
  const patterns = [
    { regex: /\[(\d+)(?:\s*\([^)]+\))?\]/g, name: 'bracket' }, // Match [1] or [1 (1:48)]
    { regex: /\.(\d+)(?:\s*\([^)]+\))/g, name: 'dot' },
    { regex: /(\d+)(?:\s*\([^)]+\))/g, name: 'number' }, // Number with timestamp like "1 (1:48)"
  ]
  
  const allMatches: Array<{ index: number; length: number; num: number; hasSpace: boolean }> = []
  
  patterns.forEach(({ regex, name }) => {
    let match
    regex.lastIndex = 0
    while ((match = regex.exec(text)) !== null) {
      const fullMatch = match[0]
      const num = Number.parseInt(match[1])
      const matchIndex = match.index
      
      if (name === 'number') {
        const prevChar = matchIndex > 0 ? text[matchIndex - 1] : ' '
        const nextCharIndex = matchIndex + fullMatch.length
        const nextChar = nextCharIndex < text.length ? text[nextCharIndex] : ' '
        const nextFewChars = nextCharIndex < text.length ? text.slice(nextCharIndex, nextCharIndex + 5) : ''
        
        if (/[a-zA-Z0-9]/.test(prevChar) && prevChar !== ')' && prevChar !== ' ' && prevChar !== '.') {
          continue
        }
        if (/[a-zA-Z]/.test(nextChar)) {
          continue
        }
        if (/\d/.test(nextChar)) {
          if (!/^\s*\d+\s*\(/.test(nextFewChars)) {
            continue
          }
        }
      }
      
      const overlaps = allMatches.some(
        (existing) =>
          matchIndex < existing.index + existing.length &&
          matchIndex + fullMatch.length > existing.index
      )
      
      if (!overlaps) {
        const hasSpaceBefore = matchIndex > 0 && text[matchIndex - 1] === ' '
        allMatches.push({
          index: matchIndex,
          length: fullMatch.length,
          num: num,
          hasSpace: hasSpaceBefore && name === 'number',
        })
      }
    }
  })
  
  allMatches.sort((a, b) => a.index - b.index)
  
  const uniqueMatches: Array<{ index: number; length: number; num: number; hasSpace: boolean }> = []
  allMatches.forEach((match) => {
    const overlaps = uniqueMatches.some(
      (existing) =>
        match.index < existing.index + existing.length &&
        match.index + match.length > existing.index
    )
    if (!overlaps) {
      uniqueMatches.push(match)
    }
  })
  
  uniqueMatches.forEach((match) => {
    if (match.index > lastIndex) {
      let textBefore = text.slice(lastIndex, match.index)
      if (match.hasSpace) {
        textBefore = textBefore.replace(/\s+$/, "")
      }
      parts.push({ type: "text", value: textBefore, num: 0 })
    }
    parts.push({ type: "citation", value: "", num: match.num })
    lastIndex = match.index + match.length
  })
  
  if (lastIndex < text.length) {
    parts.push({ type: "text", value: text.slice(lastIndex), num: 0 })
  }
  
  if (parts.length === 0) {
    return [<span key={0}>{text}</span>]
  }
  
  return parts.map((part, idx) => {
    if (part.type === "text") {
      return <span key={idx}>{part.value}</span>
    } else {
      const isHovered = hoveredCitation === part.num
      return (
        <button
          key={idx}
          onClick={() => onCitationClick?.(part.num)}
          onMouseEnter={(e) => handleCitationMouseEnter?.(part.num, e)}
          onMouseLeave={handleCitationMouseLeave}
          className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-xs font-semibold transition-all cursor-pointer ml-1.5 ${
            isHovered
              ? "bg-[#90a1b9] text-white shadow-md scale-105"
              : "bg-[#90a1b9] text-white hover:bg-[#7a8ba3] hover:shadow-sm"
          }`}
          aria-label={`Citation ${part.num}`}
        >
          {part.num}
        </button>
      )
    }
  })
}

export function ChatMessageItem({ message, onCitationClick, hoveredCitation, onCitationHover }: ChatMessageItemProps) {
  const [tooltipPosition, setTooltipPosition] = React.useState<{ x: number; y: number } | null>(null)
  const [hoveredSource, setHoveredSource] = React.useState<any>(null)
  const [isTooltipHovered, setIsTooltipHovered] = React.useState(false)
  const hideTimeoutRef = React.useRef<NodeJS.Timeout | null>(null)

  const clearHideTimeout = () => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current)
      hideTimeoutRef.current = null
    }
  }

  const handleCitationMouseEnter = (num: number, e: React.MouseEvent) => {
    clearHideTimeout()
    onCitationHover?.(num)
    const rect = e.currentTarget.getBoundingClientRect()
    setTooltipPosition({
      x: rect.left + rect.width / 2,
      y: rect.bottom,
    })
    
    // First try to find in sources
    let source = message.sources?.find((s) => s.citationNumber === num)
    
    // If not found, try to find in apiClaims
    if (!source && message.apiClaims) {
      // Search through all claims to find the citation
      for (const claim of message.apiClaims) {
        const citation = claim.citations?.find((cit) => cit.citation_id === num)
        if (citation) {
          // Try to find video info from sources by video_id or URL
          const videoSource = message.sources?.find((s) => {
            // Match by video_id
            if (s.videoId === citation.video_id || s.id === citation.video_id) return true
            // Match by URL
            if (s.youtubeUrl && citation.url) {
              const sVideoId = s.youtubeUrl.match(/[?&]v=([^&]+)/)?.[1]
              const cVideoId = citation.url.match(/[?&]v=([^&]+)/)?.[1]
              if (sVideoId && cVideoId && sVideoId === cVideoId) return true
            }
            return false
          })
          
          // Extract video ID from URL if needed
          let videoId = citation.video_id
          if (citation.url && citation.url.includes("v=")) {
            const match = citation.url.match(/[?&]v=([^&]+)/)
            if (match) {
              videoId = match[1]
            }
          }
          
          // Format timestamp as MM:SS
          const formatTimestamp = (seconds: number | null) => {
            if (seconds == null) return "00:00"
            const mins = Math.floor(seconds / 60)
            const secs = seconds % 60
            return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
          }
          
          // Create a VideoSource from the citation
          source = {
            id: videoId,
            citationNumber: num,
            videoTitle: videoSource?.videoTitle || "Video",
            channelName: citation.speaker || videoSource?.channelName || "Unknown",
            publishDate: videoSource?.publishDate || new Date().toISOString().split("T")[0],
            timestamp: formatTimestamp(citation.timestamp_seconds),
            timestampSeconds: citation.timestamp_seconds || 0,
            thumbnailUrl: videoSource?.thumbnailUrl || "",
            youtubeUrl: citation.url || videoSource?.youtubeUrl || "",
            videoId: videoId,
            date: videoSource?.date || new Date().toISOString().split("T")[0],
            expertName: citation.speaker || videoSource?.expertName || "Unknown",
            expertCredentials: citation.speaker || videoSource?.expertCredentials || "Expert",
            expertAvatar: videoSource?.expertAvatar || "",
            quote: citation.chunk_text || claim.claim || "",
          }
          break // Found the citation, exit loop
        }
      }
    }
    
    setHoveredSource(source)
  }

  const handleCitationMouseLeave = () => {
    hideTimeoutRef.current = setTimeout(() => {
      if (!isTooltipHovered) {
        onCitationHover?.(null)
        setTooltipPosition(null)
        setHoveredSource(null)
      }
    }, 150)
  }

  const handleTooltipMouseEnter = () => {
    clearHideTimeout()
    setIsTooltipHovered(true)
  }

  const handleTooltipMouseLeave = () => {
    setIsTooltipHovered(false)
    onCitationHover?.(null)
    setTooltipPosition(null)
    setHoveredSource(null)
  }

  React.useEffect(() => {
    return () => clearHideTimeout()
  }, [])

  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="flex max-w-[80%] items-start gap-3">
          <div className="rounded-2xl bg-sparq px-4 py-3 text-white">
            <p className="text-sm leading-relaxed">{message.content}</p>
          </div>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
            <User className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center">
          <img src="/sparqnow-icon.svg" alt="SPARQNOW" className="h-full w-full object-contain" />
        </div>
        <div className="flex-1 space-y-3">
          {message.sourceCount && <SourceCountBadge sourceCount={message.sourceCount} />}

          <div className="prose prose-sm max-w-none dark:prose-invert">
            <ReactMarkdown
              components={{
                // Process text nodes to extract citations before ReactMarkdown processes links
                text: ({ children }) => {
                  if (typeof children === "string" && children.trim()) {
                    try {
                      return (
                        <>
                          {parseCitationsInText(
                            children,
                            onCitationClick,
                            onCitationHover,
                            handleCitationMouseEnter,
                            handleCitationMouseLeave,
                            hoveredCitation
                          )}
                        </>
                      )
                    } catch (error) {
                      console.error("Error parsing citations:", error)
                      return <>{children}</>
                    }
                  }
                  return <>{children}</>
                },
                // Handle link elements that might contain citations
                a: ({ href, children, ...props }) => {
                  try {
                    // Check if this link is actually a citation
                    const childrenStr = typeof children === "string" ? children : String(children || "")
                    const citationMatch = childrenStr.match(/^\[?(\d+)(?:\s*\([^)]+\))?\]?$/)
                    
                    if (citationMatch) {
                      const citationNum = Number.parseInt(citationMatch[1])
                      if (!isNaN(citationNum)) {
                        const isHovered = hoveredCitation === citationNum
                        return (
                          <button
                            onClick={() => onCitationClick?.(citationNum)}
                            onMouseEnter={(e) => handleCitationMouseEnter(citationNum, e)}
                            onMouseLeave={handleCitationMouseLeave}
                            className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-xs font-semibold transition-all cursor-pointer ml-1.5 ${
                              isHovered
                                ? "bg-[#90a1b9] text-white shadow-md scale-105"
                                : "bg-[#90a1b9] text-white hover:bg-[#7a8ba3] hover:shadow-sm"
                            }`}
                            aria-label={`Citation ${citationNum}`}
                          >
                            {citationNum}
                          </button>
                        )
                      }
                    }
                  } catch (error) {
                    console.error("Error processing citation link:", error)
                  }
                  // Regular link
                  return <a href={href} {...props}>{children}</a>
                },
                p: ({ children }) => (
                  <p className="mb-3 leading-relaxed last:mb-0">{children}</p>
                ),
                strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        </div>
      </div>

      {tooltipPosition && hoveredSource && (
        <div 
          onMouseEnter={handleTooltipMouseEnter}
          onMouseLeave={handleTooltipMouseLeave}
          className="pointer-events-none"
        >
          <div className="pointer-events-auto">
            <CitationHoverTooltip 
              source={hoveredSource} 
              position={tooltipPosition}
              onClose={() => {
                onCitationHover?.(null)
                setTooltipPosition(null)
                setHoveredSource(null)
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
