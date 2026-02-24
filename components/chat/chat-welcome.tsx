"use client"

import * as React from "react"
import {
  Mic,
  SlidersHorizontal,
  Lightbulb,
  Send,
  RotateCw,
  X,
  EllipsisVertical,
  History,
  UserSearch,
  AtSign,
  Moon,
  Sun,
  Bookmark,
  BotMessageSquare,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Link from "next/link"
import { MentionAutocomplete } from "@/components/chat/mention-autocomplete"
import { ChatHistoryFilters } from "@/components/chat/chat-history-filters"
import { MOCK_SUGGESTED_QUESTIONS, MOCK_EXPERTS } from "@/lib/mock-data"
import { useRouter } from "next/navigation"
import { useTheme } from "@/components/theme-provider"
import type { ChatFilters } from "@/lib/types"

export const ChatWelcome = () => {
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const [input, setInput] = React.useState("")
  const [showMentions, setShowMentions] = React.useState(false)
  const [mentionQuery, setMentionQuery] = React.useState("")
  const [cursorPosition, setCursorPosition] = React.useState(0)
  const [showFilters, setShowFilters] = React.useState(false)
  const [filters, setFilters] = React.useState<ChatFilters>({})
  const inputRef = React.useRef<HTMLInputElement>(null)
  const filterButtonRef = React.useRef<HTMLButtonElement>(null)

  const hasInput = input.trim().length > 0

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    const cursorPos = e.target.selectionStart || 0
    setInput(value)
    setCursorPosition(cursorPos)

    // Check for @ mention trigger
    const textBeforeCursor = value.slice(0, cursorPos)
    const lastAtIndex = textBeforeCursor.lastIndexOf("@")

    if (lastAtIndex !== -1) {
      const textAfterAt = textBeforeCursor.slice(lastAtIndex + 1)
      // Only show mentions if @ is at start or preceded by space
      if (lastAtIndex === 0 || value[lastAtIndex - 1] === " ") {
        setMentionQuery(textAfterAt)
        setShowMentions(true)
      } else {
        setShowMentions(false)
      }
    } else {
      setShowMentions(false)
    }
  }

  const handleMentionSelect = (mention: string) => {
    const textBeforeCursor = input.slice(0, cursorPosition)
    const lastAtIndex = textBeforeCursor.lastIndexOf("@")
    const textBeforeAt = input.slice(0, lastAtIndex)
    const textAfterCursor = input.slice(cursorPosition)

    const newValue = `${textBeforeAt}@${mention} ${textAfterCursor}`
    setInput(newValue)
    setShowMentions(false)

    // Focus back on input
    setTimeout(() => {
      inputRef.current?.focus()
      const newCursorPos = lastAtIndex + mention.length + 2
      inputRef.current?.setSelectionRange(newCursorPos, newCursorPos)
    }, 0)
  }

  const handleQuestionClick = (question: string) => {
    setInput(question)
    inputRef.current?.focus()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    
    // Generate unique session_id for each question
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
    
    // Navigate to conversation page with query and session_id
    const query = encodeURIComponent(input.trim())
    router.push(`/chat/conversation/demo?query=${query}&session_id=${sessionId}`)
  }

  const handleRemoveFilter = (filterType: keyof ChatFilters) => {
    setFilters((prev) => {
      const newFilters = { ...prev }
      delete newFilters[filterType]
      return newFilters
    })
  }

  const handleClearAllFilters = () => {
    setFilters({})
  }

  const handleFilterClick = (filterType: keyof ChatFilters) => {
    setShowFilters(true)
  }

  const getActiveFilters = () => {
    const active: Array<{ type: keyof ChatFilters; label: string }> = []
    if (filters.speakers && filters.speakers.length > 0) {
      const speakerNames = filters.speakers
        .map((id) => MOCK_EXPERTS.find((e) => e.id === id)?.name)
        .filter(Boolean)
        .join(", ")
      active.push({ type: "speakers", label: `Speakers: ${speakerNames}` })
    }
    if (filters.category) {
      active.push({ type: "category", label: `Category: ${filters.category}` })
    }
    if (filters.timeframe) {
      active.push({ type: "timeframe", label: `Timeframe: ${filters.timeframe}` })
    }
    return active
  }

  const activeFilters = getActiveFilters()

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-3xl space-y-12">
        <div className="text-center space-y-3">
          <h1 className="text-5xl font-bold tracking-tight font-[family-name:var(--font-poppins)]">
            <span className="text-sparq dark:text-white">SPARQ</span>
            <span className="text-now">NOW</span>
          </h1>
          <p className="text-muted-foreground text-xl">Trusted Insights. Simplified</p>
        </div>

        {/* Main Input Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative w-full">
            <div className="relative">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      ref={filterButtonRef}
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setShowFilters(true)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-lg text-muted-foreground hover:text-foreground dark:text-zinc-400 dark:hover:text-white z-10"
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
              <Input
                ref={inputRef}
                value={input}
                onChange={handleInputChange}
                placeholder="Ask @YourFavouriteExpert almost anything"
                className="h-24 pl-16 pr-28 text-base rounded-2xl"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {hasInput && (
                  <Button
                    type="submit"
                    size="icon"
                    className="h-10 w-10 rounded-lg bg-sparq hover:bg-sparq/90 text-white"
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

              {/* Mention Autocomplete Dropdown */}
              {showMentions && (
                <MentionAutocomplete
                  query={mentionQuery}
                  onSelect={handleMentionSelect}
                  onClose={() => setShowMentions(false)}
                />
              )}
            </div>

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

          {activeFilters.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 ml-3">
              {activeFilters.map((filter) => (
                <Badge
                  key={filter.type}
                  onClick={() => handleFilterClick(filter.type)}
                  className="gap-2 px-3 py-1.5 bg-sparq/10 text-sparq hover:bg-sparq/20 border border-sparq/20 cursor-pointer"
                >
                  {filter.label}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleRemoveFilter(filter.type)
                    }}
                    className="hover:bg-sparq/30 rounded-full"
                  >
                    <X className="h-3 w-3" />
                    <span className="sr-only">Remove filter</span>
                  </button>
                </Badge>
              ))}
              <button
                type="button"
                onClick={handleClearAllFilters}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Clear filters
              </button>
            </div>
          )}
        </form>

        <div className="space-y-3">
          {MOCK_SUGGESTED_QUESTIONS.slice(0, 3).map((q) => (
            <button
              key={q.id}
              onClick={() => handleQuestionClick(q.question)}
              className="group flex items-start gap-3 text-left text-muted-foreground hover:text-foreground transition-colors w-full ml-3"
            >
              <div className="flex h-10 w-10 items-center justify-center flex-shrink-0">
                <Lightbulb className="h-5 w-5" />
              </div>
              <span className="text-sm leading-relaxed pt-2">{q.question}</span>
            </button>
          ))}
          <button className="flex items-start gap-3 text-left text-muted-foreground hover:text-foreground transition-colors w-full text-sm ml-3">
            <div className="flex h-10 w-10 items-center justify-center flex-shrink-0">
              <RotateCw className="h-5 w-5" />
            </div>
            <span className="leading-relaxed pt-2">... load more suggestions</span>
          </button>
        </div>
      </div>

      <ChatHistoryFilters
        filters={filters}
        onFilterChange={setFilters}
        open={showFilters}
        onOpenChange={setShowFilters}
      />
    </div>
  )
}
