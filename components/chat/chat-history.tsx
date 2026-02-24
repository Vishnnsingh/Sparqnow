"use client"

import * as React from "react"
import {
  Plus,
  Search,
  Trash2,
  Archive,
  X,
  Check,
  Star,
  Edit,
  FolderInput,
  FolderMinus,
  SlidersHorizontal,
} from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { MOCK_CHAT_HISTORY, MOCK_EXPERTS } from "@/lib/mock-data"
import { ChatHistoryFilters } from "./chat-history-filters"

export function ChatHistory() {
  const [conversations, setConversations] = React.useState(
    MOCK_CHAT_HISTORY.map((chat) => ({
      id: chat.id,
      title: chat.title,
      messages: [],
      createdAt: chat.timestamp,
      updatedAt: chat.timestamp,
      filters: {
        expertScope: "single" as const,
        expertId: chat.expert.id,
        categories: [chat.category],
      },
    })),
  )
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set())
  const [isSelectMode, setIsSelectMode] = React.useState(false)
  const [isHovered, setIsHovered] = React.useState<string | null>(null) // New state for hover
  const [showFilters, setShowFilters] = React.useState(false)
  const [filters, setFilters] = React.useState({
    speakers: [] as string[],
    category: null as string | null,
    categories: [] as string[],
    timeframe: null as string | null,
    expertScope: null as "single" | "all" | null,
  })

  const filteredConversations = React.useMemo(() => {
    return conversations.filter((conv) => {
      if (searchQuery && !conv.title.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false
      }
      if (filters.speakers.length > 0 && !filters.speakers.includes(conv.filters.expertId)) {
        return false
      }
      if (filters.category && conv.filters.categories[0] !== filters.category) {
        return false
      }
      if (filters.categories.length > 0 && !filters.categories.some((cat) => conv.filters.categories.includes(cat))) {
        return false
      }
      if (filters.timeframe) {
        // Implement timeframe filtering logic here
        return false
      }
      if (filters.expertScope === "single" && conv.filters.expertScope !== "single") {
        return false
      }
      if (filters.expertScope === "all" && conv.filters.expertScope !== "all") {
        return false
      }
      return true
    })
  }, [conversations, searchQuery, filters])

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this conversation?")) {
      setConversations((prev) => prev.filter((c) => c.id !== id))
      setSelectedIds((prev) => {
        const newSet = new Set(prev)
        newSet.delete(id)
        return newSet
      })
    }
  }

  const handleBulkDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedIds.size} conversations?`)) {
      setConversations((prev) => prev.filter((c) => !selectedIds.has(c.id)))
      setSelectedIds(new Set())
      setIsSelectMode(false)
    }
  }

  const handleSelectToggle = (id: string) => {
    setSelectedIds((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(id)) {
        newSet.delete(id)
      } else {
        newSet.add(id)
      }
      return newSet
    })
  }

  const handleSelectAll = () => {
    if (selectedIds.size === filteredConversations.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(filteredConversations.map((c) => c.id)))
    }
  }

  const handleFilterChange = (newFilters: typeof filters) => {
    setFilters(newFilters)
  }

  const getSpeakerName = (speakerId: string) => {
    const expert = MOCK_EXPERTS.find((e) => e.id === speakerId)
    return expert?.name || speakerId
  }

  const removeSpeaker = (speakerId: string) => {
    setFilters((prev) => ({
      ...prev,
      speakers: prev.speakers.filter((id) => id !== speakerId),
    }))
  }

  const removeCategory = (category: string) => {
    setFilters((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c !== category),
      category: prev.category === category ? null : prev.category,
    }))
  }

  const clearFilters = () => {
    setFilters({
      speakers: [],
      category: null,
      categories: [],
      timeframe: null,
      expertScope: null,
    })
  }

  const hasActiveFilters =
    filters.speakers.length > 0 ||
    filters.category !== null ||
    filters.categories.length > 0 ||
    filters.timeframe !== null ||
    filters.expertScope !== null

  const getRelativeTime = (date: Date) => {
    const now = new Date()
    const diffInMs = now.getTime() - date.getTime()
    const diffInMins = Math.floor(diffInMs / (1000 * 60))

    if (diffInMins < 60) return `${diffInMins} minute${diffInMins !== 1 ? "s" : ""} ago`
    const diffInHours = Math.floor(diffInMins / 60)
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours !== 1 ? "s" : ""} ago`
    const diffInDays = Math.floor(diffInHours / 24)
    if (diffInDays < 7) return `${diffInDays} day${diffInDays !== 1 ? "s" : ""} ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b bg-background px-6 py-6">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-4xl font-normal">Chats</h1>
            <Button
              asChild
              className="gap-2 rounded-lg bg-black hover:bg-black/90 dark:bg-white dark:text-black dark:hover:bg-white/90"
            >
              <Link href="/chat">
                <Plus className="h-4 w-4" />
                New chat
              </Link>
            </Button>
          </div>

          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your chats..."
              className="h-12 rounded-xl border-border pl-12 text-base"
            />
          </div>

          <div className="flex items-center justify-between pl-9">
            <div className="flex items-center gap-2">
              <span className="text-base text-muted-foreground">
                {filteredConversations.length} chat{filteredConversations.length !== 1 ? "s" : ""} with SPARQNOW
              </span>
              {!isSelectMode && (
                <button
                  onClick={() => setIsSelectMode(true)}
                  className="text-base font-medium text-sparq hover:underline"
                >
                  Select
                </button>
              )}
            </div>

            {!isSelectMode && (
              <div className="flex items-center gap-2">
                {hasActiveFilters && (
                  <button onClick={clearFilters} className="text-sm text-muted-foreground hover:text-foreground">
                    Clear filters
                  </button>
                )}
                <Button variant="ghost" size="sm" onClick={() => setShowFilters(true)} className="gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  Filter
                </Button>
              </div>
            )}
          </div>

          {isSelectMode && (
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-4">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div>
                        <Checkbox
                          checked={
                            selectedIds.size === filteredConversations.length && filteredConversations.length > 0
                          }
                          onCheckedChange={handleSelectAll}
                        />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Select all</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <span className="text-sm text-muted-foreground">{selectedIds.size} selected</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleBulkDelete}
                  disabled={selectedIds.size === 0}
                  className="h-8 w-8"
                >
                  <Archive className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleBulkDelete}
                  disabled={selectedIds.size === 0}
                  className="h-8 w-8"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setIsSelectMode(false)
                  setSelectedIds(new Set())
                }}
                className="h-8 w-8"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}

          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2">
              {filters.speakers.map((speakerId) => (
                <div
                  key={speakerId}
                  className="flex items-center gap-2 rounded-md border bg-secondary px-3 py-1.5 text-sm font-normal"
                >
                  <span>Speakers: {getSpeakerName(speakerId)}</span>
                  <button onClick={() => removeSpeaker(speakerId)} className="hover:text-foreground">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {filters.category && (
                <div className="flex items-center gap-2 rounded-md border bg-secondary px-3 py-1.5 text-sm font-normal">
                  <span>Category: {filters.category}</span>
                  <button onClick={() => removeCategory(filters.category!)} className="hover:text-foreground">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              {filters.categories.map((category) => (
                <div
                  key={category}
                  className="flex items-center gap-2 rounded-md border bg-secondary px-3 py-1.5 text-sm font-normal"
                >
                  <span>{category}</span>
                  <button onClick={() => removeCategory(category)} className="hover:text-foreground">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {filters.timeframe && (
                <div className="flex items-center gap-2 rounded-md border bg-secondary px-3 py-1.5 text-sm font-normal">
                  <span>{filters.timeframe}</span>
                  <button
                    onClick={() => setFilters((prev) => ({ ...prev, timeframe: null }))}
                    className="hover:text-foreground"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              {filters.expertScope && (
                <div className="flex items-center gap-2 rounded-md border bg-secondary px-3 py-1.5 text-sm font-normal">
                  <span>{filters.expertScope === "single" ? "Single Expert" : "All Experts"}</span>
                  <button
                    onClick={() => setFilters((prev) => ({ ...prev, expertScope: null }))}
                    className="hover:text-foreground"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 px-6 py-4">
        <div className="mx-auto max-w-4xl">
          {filteredConversations.length > 0 ? (
            <div className="divide-y divide-border">
              {filteredConversations.map((conversation) => {
                return (
                  <div
                    key={conversation.id}
                    className="group relative flex items-start gap-3 py-4 transition-colors hover:bg-muted/30"
                    onMouseEnter={() => setIsHovered(conversation.id)}
                    onMouseLeave={() => setIsHovered(null)}
                  >
                    <div className="flex h-6 w-6 items-center justify-center pt-1">
                      {(isSelectMode || isHovered === conversation.id) && (
                        <Checkbox
                          checked={selectedIds.has(conversation.id)}
                          onCheckedChange={() => handleSelectToggle(conversation.id)}
                        />
                      )}
                    </div>

                    <Link href={`/chat/conversation/${conversation.id}`} className="flex-1 min-w-0">
                      <div className="space-y-1">
                        <h3 className="font-medium leading-snug line-clamp-1">{conversation.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          Last message {getRelativeTime(conversation.updatedAt)}
                          {conversation.filters?.categories && conversation.filters.categories.length > 0 && (
                            <span> in {conversation.filters.categories[0]}</span>
                          )}
                        </p>
                      </div>
                    </Link>

                    {!isSelectMode && isHovered === conversation.id && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <span className="text-lg leading-none">...</span>
                            <span className="sr-only">More options</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                          <DropdownMenuItem
                            onClick={() => {
                              handleSelectToggle(conversation.id)
                              setIsSelectMode(true)
                            }}
                          >
                            <Check className="mr-3 h-4 w-4" />
                            Select
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Star className="mr-3 h-4 w-4" />
                            Unstar
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="mr-3 h-4 w-4" />
                            Rename
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <FolderInput className="mr-3 h-4 w-4" />
                            Change project
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <FolderMinus className="mr-3 h-4 w-4" />
                            Remove from project
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleDelete(conversation.id)} className="text-destructive">
                            <Trash2 className="mr-3 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-muted-foreground">No conversations found</p>
            </div>
          )}
        </div>
      </main>

      <ChatHistoryFilters
        open={showFilters}
        onOpenChange={setShowFilters}
        filters={filters}
        onFilterChange={handleFilterChange}
      />
    </div>
  )
}
