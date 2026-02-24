"use client"

import * as React from "react"
import {
  Send,
  Mic,
  SlidersHorizontal,
  EllipsisVertical,
  History,
  UserSearch,
  AtSign,
  Moon,
  Sun,
  Bookmark,
  BotMessageSquare,
  X,
} from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useTheme } from "@/components/theme-provider"
import { ChatMessageItem } from "@/components/chat/chat-message-item"
import { CitationModal } from "@/components/chat/citation-modal"
import { SuggestedFollowups } from "@/components/chat/suggested-followups"
import { ChatHistoryFilters } from "@/components/chat/chat-history-filters"
import { ResponseActionBar } from "@/components/chat/response-action-bar"
import { RelatedQuestions } from "@/components/chat/related-questions"
import { SourcesSidePanel } from "@/components/chat/sources-side-panel"
import { MOCK_EXPERTS } from "@/lib/mock-data"
import type { ChatMessage, VideoSource, ChatFilters, Source } from "@/lib/types"

interface ChatResponseWithSourcesProps {
  messages: ChatMessage[]
  sources: Source[]
  relatedQuestions?: string[]
  isLoading?: boolean
  apiClaims?: Array<{
    claim: string
    citations: Array<{
      video_id: string
      speaker: string
      timestamp_seconds: number | null
      url: string
      confidence: number
      chunk_text: string
      citation_id: number
    }>
  }>
}

export function ChatResponseWithSources({ messages: initialMessages, sources: initialSources, relatedQuestions, isLoading: externalIsLoading, apiClaims = [] }: ChatResponseWithSourcesProps) {
  const [messages, setMessages] = React.useState<ChatMessage[]>(initialMessages)
  const [sources, setSources] = React.useState<Source[]>(initialSources || [])
  const [input, setInput] = React.useState("")
  const [isLoading, setIsLoading] = React.useState(false)
  
  // Sync messages when initialMessages changes
  React.useEffect(() => {
    setMessages(initialMessages)
  }, [initialMessages])
  
  // Sync sources when initialSources changes
  React.useEffect(() => {
    if (initialSources) {
      setSources(initialSources)
    }
  }, [initialSources])
  
  // Show loading if either external (initial API call) or internal (follow-up) loading is true
  const showLoading = (externalIsLoading ?? false) || isLoading
  const [selectedCitations, setSelectedCitations] = React.useState<VideoSource[] | null>(null)
  const [hoveredCitation, setHoveredCitation] = React.useState<number | null>(null)
  const [showFilters, setShowFilters] = React.useState(false)
  const [filters, setFilters] = React.useState<ChatFilters>({})
  const [showSourcesPanel, setShowSourcesPanel] = React.useState(false)
  const messagesEndRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const { theme, setTheme } = useTheme()

  const scrollToBottom = () => {
    setTimeout(() => {
      if (messagesEndRef.current) {
        const container = messagesEndRef.current.closest('.overflow-y-auto')
        if (container) {
          container.scrollTop = container.scrollHeight
        }
      }
    }, 100)
  }

  React.useEffect(() => {
    scrollToBottom()
  }, [messages, showLoading])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    const currentInput = input
    setInput("")
    setIsLoading(true)

    try {
      // Generate unique session_id for each question
      const sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: currentInput,
          session_id: sessionId,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `Failed to fetch chat response: ${response.status}`)
      }

      const data = await response.json()

      // Validate response structure
      if (!data || !data.answer) {
        throw new Error("Invalid API response: missing answer data")
      }

      // Parse answer_text
      const answerText = data.answer.answer_text || ""
      const videoResources = data.answer.video_resources || []
      const claims = data.answer.claims || []
      const primaryExpert = data.answer.primary_expert?.name || null
      const otherExperts = data.answer.other_experts_included || []
      
      // Find primary expert avatar from video resources
      const primaryExpertAvatar = primaryExpert 
        ? videoResources.find((v: any) => v.speaker === primaryExpert)?.thumbnail_url || null
        : null

      // Map video_resources to Source type
      const mappedSources: Source[] = (videoResources || []).map((video: any, index: number) => {
        if (!video || !video.video_id) {
          console.warn("Invalid video resource:", video)
          return null
        }

        const relatedClaims = (claims || []).filter((claim: any) =>
          claim?.citations?.some((citation: any) => citation?.video_id === video.video_id)
        )

        const citationNumbers: number[] = []
        relatedClaims.forEach((claim: any) => {
          if (claim?.citations && Array.isArray(claim.citations)) {
            claim.citations.forEach((citation: any) => {
              if (citation?.video_id === video.video_id && citation?.citation_id && !citationNumbers.includes(citation.citation_id)) {
                citationNumbers.push(citation.citation_id)
              }
            })
          }
        })

        const firstCitation = relatedClaims[0]?.citations?.[0]

        return {
          id: video.video_id,
          citationNumber: citationNumbers[0] || index + 1,
          citationNumbers: citationNumbers.length > 0 ? citationNumbers : [index + 1],
          citations: relatedClaims.flatMap((claim: any) => {
            if (!claim?.citations || !Array.isArray(claim.citations)) return []
            return claim.citations
              .filter((c: any) => c?.video_id === video.video_id)
              .map((c: any) => ({
                citationNumber: c.citation_id || 0,
                speaker: c.speaker || video.speaker || "Unknown",
                quote: c.chunk_text || claim.claim || "",
                timestamp: c.timestamp_seconds != null
                  ? `${Math.floor(c.timestamp_seconds / 60)}:${String(c.timestamp_seconds % 60).padStart(2, "0")}`
                  : "00:00",
                timestampSeconds: c.timestamp_seconds || 0,
              }))
          }),
          title: video.title || "Untitled Video",
          expert: {
            id: video.video_id,
            name: video.speaker || "Unknown",
            handle: video.video_id,
            title: video.speaker || "Expert",
            verified: false,
            available: true,
            contentCount: 0,
            category: "",
          },
          thumbnail: video.thumbnail_url || "",
          duration: "",
          timestamp: firstCitation?.timestamp_seconds != null
            ? `${Math.floor(firstCitation.timestamp_seconds / 60)}:${String(firstCitation.timestamp_seconds % 60).padStart(2, "0")}`
            : "00:00",
          date: new Date().toISOString().split("T")[0],
          type: "video",
          url: video.url || "",
          channelName: video.speaker || "Unknown",
        }
      }).filter((source): source is Source => source !== null)

      // Debug: Log primary expert data
      console.log("=== Setting sourceCount ===")
      console.log("primaryExpert:", primaryExpert)
      console.log("primaryExpert type:", typeof primaryExpert)
      console.log("primaryExpert trimmed:", primaryExpert?.trim())
      
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: answerText,
        timestamp: new Date(),
        sourceCount: {
          videoCount: videoResources.length,
          expertCount: primaryExpert 
            ? (otherExperts.length > 0 ? otherExperts.length + 1 : 1)
            : new Set(videoResources.map((v: any) => v.speaker || "Unknown").filter((s: string) => s !== "Unknown")).size || 1,
          timeframe: "Last 30 days",
          primaryExpert: primaryExpert && primaryExpert.trim() ? primaryExpert.trim() : undefined,
          primaryExpertAvatar: primaryExpertAvatar || undefined,
        },
        sources: mappedSources.map((source) => ({
          id: source.id,
          citationNumber: source.citationNumber,
          videoTitle: source.title,
          channelName: source.channelName || source.expert.name,
          publishDate: source.date,
          timestamp: source.timestamp || "00:00",
          timestampSeconds: (() => {
            if (source.citations?.[0]?.timestampSeconds != null) {
              return source.citations[0].timestampSeconds
            }
            try {
              const parts = (source.timestamp || "00:00").split(":")
              if (parts.length >= 2) {
                const mins = Number.parseInt(parts[0]) || 0
                const secs = Number.parseInt(parts[1]) || 0
                return mins * 60 + secs
              }
            } catch (e) {
              console.warn("Error parsing timestamp:", source.timestamp)
            }
            return 0
          })(),
          thumbnailUrl: source.thumbnail,
          youtubeUrl: source.url,
          videoId: source.url.includes("v=") ? source.url.split("v=")[1].split("&")[0] : source.id,
          date: source.date,
          expertName: source.expert.name,
          expertCredentials: source.expert.title,
          expertAvatar: source.expert.avatar,
          quote: source.citations?.[0]?.quote || "",
        })),
        apiClaims: claims,
      }

      setMessages((prev) => [...prev, assistantMessage])
      setSources((prev) => [...prev, ...mappedSources])
    } catch (error) {
      console.error("Error fetching chat response:", error)
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred"
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `Sorry, I encountered an error while processing your request: ${errorMessage}. Please try again.`,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, assistantMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleClearChat = () => {
    if (confirm("Are you sure you want to clear this conversation?")) {
      setMessages([])
    }
  }

  const handleCitationClick = (citationNumber: number) => {
    const lastAssistantMessage = messages.filter((m) => m.role === "assistant").pop()
    if (lastAssistantMessage?.sources) {
      const citedSources = lastAssistantMessage.sources.filter((s) => s.citationNumber === citationNumber)
      setSelectedCitations(citedSources)
    }
  }

  const handleFollowupClick = (question: string) => {
    setInput(question)
    inputRef.current?.focus()
  }

  const handleFilterChange = (newFilters: ChatFilters) => {
    setFilters(newFilters)
  }

  const handleClearFilters = () => {
    setFilters({})
  }

  const getFilterSpeakerNames = () => {
    if (!filters.speakers) return []
    return filters.speakers.map((id) => MOCK_EXPERTS.find((e) => e.id === id)?.name).filter(Boolean) as string[]
  }

  const getTimeframeLabel = (timeframe: string) => {
    const labels: Record<string, string> = {
      "last-7-days": "Last 7 days",
      "last-30-days": "Last 30 days",
      "last-3-months": "Last 3 months",
      "last-6-months": "Last 6 months",
      "last-year": "Last year",
      "all-time": "All time",
      custom: "Custom range",
    }
    return labels[timeframe] || timeframe
  }

  const speakerNames = getFilterSpeakerNames()
  const activeFilterCount =
    (filters.categories?.length || 0) +
    (filters.speakers?.length || 0) +
    (filters.expertScope ? 1 : 0) +
    (filters.category ? 1 : 0) +
    (filters.timeframe ? 1 : 0)

  return (
    <div className="flex h-screen flex-col">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto" style={{ paddingBottom: '130px' }}>
        <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
          {messages.map((message, index) => (
            <React.Fragment key={message.id}>
              <ChatMessageItem
                message={message}
                onCitationClick={handleCitationClick}
                hoveredCitation={hoveredCitation}
                onCitationHover={setHoveredCitation}
              />
              {/* Action bar after each assistant message - aligned with text (icon 32px + gap 12px = 44px) */}
              {message.role === "assistant" && (
                <div className="ml-11">
                  <ResponseActionBar
                    sourceCount={message.sourceCount?.videoCount || sources.length}
                    onCopy={() => navigator.clipboard.writeText(message.content)}
                    onSourcesClick={() => setShowSourcesPanel(true)}
                  />
                </div>
              )}
            </React.Fragment>
          ))}
          {showLoading && (
            <div className="flex items-center gap-3 text-muted-foreground">
              <div className="flex h-8 w-8 items-center justify-center">
                <img src="/sparqnow-icon.svg" alt="SPARQNOW" className="h-8 w-8 animate-pulse" />
              </div>
              <p className="text-sm">Analyzing insights...</p>
            </div>
          )}

          {/* Related Questions section after all messages */}
          {messages.length > 0 && !showLoading && relatedQuestions && relatedQuestions.length > 0 && (
            <RelatedQuestions
              questions={relatedQuestions}
              onQuestionClick={handleFollowupClick}
            />
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input with solid background */}
      <div className="fixed bottom-0 left-0 right-0 bg-background pt-2 z-10">
        <div className="mx-auto max-w-3xl px-4">
          <div className="relative w-full">
            <form onSubmit={handleSubmit} className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setShowFilters(true)}
                        className="h-10 w-10 rounded-lg text-muted-foreground hover:text-foreground dark:text-zinc-400 dark:hover:text-white"
                      >
                        <SlidersHorizontal className="h-5 w-5" />
                        <span className="sr-only">Filters</span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      <p>Filter by Category, Experts, Timeframe etc.</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a follow-up..."
                disabled={isLoading}
                className="h-14 pl-16 pr-28 rounded-xl shadow-lg"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {input.trim() && (
                  <Button
                    type="submit"
                    size="icon"
                    disabled={!input.trim() || isLoading}
                    className="h-10 w-10 rounded-lg bg-sparq hover:bg-sparq/90"
                  >
                    <Send className="h-5 w-5" />
                    <span className="sr-only">Send message</span>
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 rounded-lg text-muted-foreground hover:text-foreground dark:text-zinc-400 dark:hover:text-white"
                >
                  <Mic className="h-5 w-5" />
                  <span className="sr-only">Voice input</span>
                </Button>
              </div>
            </form>

            <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-[calc(100%+0.75rem)]">
              <TooltipProvider>
                <Tooltip>
                  <DropdownMenu>
                    <TooltipTrigger asChild>
                      <DropdownMenuTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-10 w-10 rounded-lg text-muted-foreground hover:text-foreground dark:text-zinc-400 dark:hover:text-white"
                        >
                          <EllipsisVertical className="h-5 w-5" />
                          <span className="sr-only">More</span>
                        </Button>
                      </DropdownMenuTrigger>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>More</p>
                    </TooltipContent>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuItem className="flex items-center gap-3">
                        <Bookmark className="h-4 w-4" />
                        <span>Save Chat</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/chat" className="flex items-center gap-3 cursor-pointer">
                          <BotMessageSquare className="h-4 w-4" />
                          <span>New Chat</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/chat/history" className="flex items-center gap-3 cursor-pointer">
                          <History className="h-4 w-4" />
                          <span>Chat History</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem className="flex items-center gap-3">
                        <UserSearch className="h-4 w-4" />
                        <span>Find Experts by Topics</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem className="flex items-center gap-3">
                        <AtSign className="h-4 w-4" />
                        <span>Ask an Expert/Collection</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="flex items-center gap-3"
                        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                      >
                        {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                        <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>

          {/* Filter badges with "Clear filters" link */}
          {(speakerNames.length > 0 ||
            filters.categories ||
            filters.category ||
            filters.timeframe ||
            filters.expertScope) && (
            <div className="mt-3 mb-4 flex items-center gap-2 flex-wrap">
              {speakerNames.length > 0 && (
                <Badge variant="secondary" className="gap-2 px-3 py-1.5 bg-secondary text-sm font-normal">
                  <span className="font-medium">Speakers:</span>
                  <span>
                    {speakerNames.slice(0, 2).join(", ")}
                    {speakerNames.length > 2 ? "..." : ""}
                  </span>
                  <button
                    onClick={() => setFilters((prev) => ({ ...prev, speakers: undefined }))}
                    className="hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}

              {filters.category && (
                <Badge variant="secondary" className="gap-2 px-3 py-1.5 bg-secondary text-sm font-normal">
                  {filters.category}
                  <button
                    onClick={() => setFilters((prev) => ({ ...prev, category: undefined }))}
                    className="hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}

              {filters.categories?.map((category) => (
                <Badge
                  key={category}
                  variant="secondary"
                  className="gap-2 px-3 py-1.5 bg-secondary text-sm font-normal"
                >
                  {category}
                  <button
                    onClick={() => {
                      setFilters((prev) => ({
                        ...prev,
                        categories: prev.categories?.filter((c) => c !== category),
                      }))
                    }}
                    className="hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}

              {filters.timeframe && (
                <Badge variant="secondary" className="gap-2 px-3 py-1.5 bg-secondary text-sm font-normal">
                  {getTimeframeLabel(filters.timeframe)}
                  <button
                    onClick={() => setFilters((prev) => ({ ...prev, timeframe: undefined }))}
                    className="hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}

              {filters.expertScope && (
                <Badge variant="secondary" className="gap-2 px-3 py-1.5 bg-secondary text-sm font-normal">
                  {filters.expertScope === "all"
                    ? "All Experts"
                    : filters.expertScope === "collection"
                      ? "Collection"
                      : "Single Expert"}
                  <button
                    onClick={() => setFilters((prev) => ({ ...prev, expertScope: undefined }))}
                    className="hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}

              {/* Clear filters link at the end */}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearFilters}
                className="text-muted-foreground hover:text-foreground h-auto py-1.5 px-2"
              >
                Clear filters
              </Button>
            </div>
          )}

          {/* Disclaimer */}
          <p className="pb-2 text-center text-xs text-muted-foreground">
            SPARQNOW.ai can be inaccurate; please double-check its responses.
          </p>
        </div>
      </div>

      {/* Citation Modal */}
      {selectedCitations && (
        <CitationModal sources={selectedCitations} allSources={sources} onClose={() => setSelectedCitations(null)} />
      )}

      {/* ChatHistoryFilters component */}
      <ChatHistoryFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        open={showFilters}
        onOpenChange={setShowFilters}
      />

      {/* Sources Side Panel */}
      <SourcesSidePanel
        isOpen={showSourcesPanel}
        onClose={() => setShowSourcesPanel(false)}
        sources={sources}
      />
    </div>
  )
}
