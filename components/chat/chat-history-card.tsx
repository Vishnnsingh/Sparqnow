"use client"

import type * as React from "react"
import Link from "next/link"
import { MoreVertical, Trash2, Share2, Edit2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { ChatConversation } from "@/lib/types"

interface ChatHistoryCardProps {
  conversation: ChatConversation
  isSelectMode: boolean
  isSelected: boolean
  onSelect: () => void
  onDelete: () => void
}

export function ChatHistoryCard({ conversation, isSelectMode, isSelected, onSelect, onDelete }: ChatHistoryCardProps) {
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

  const handleCardClick = (e: React.MouseEvent) => {
    if (isSelectMode) {
      e.preventDefault()
      onSelect()
    }
  }

  return (
    <div
      className={`group relative flex items-start gap-3 rounded-2xl border bg-card p-4 transition-all ${
        isSelectMode ? "cursor-pointer" : ""
      } ${isSelected ? "ring-2 ring-sparq" : "hover:border-border hover:shadow-md"}`}
      onClick={handleCardClick}
    >
      {/* Checkbox for select mode */}
      {isSelectMode && (
        <div className="pt-1">
          <Checkbox checked={isSelected} onCheckedChange={onSelect} />
        </div>
      )}

      {/* Content */}
      <Link href={`/chat/conversation/${conversation.id}`} className="flex-1 min-w-0">
        <div className="space-y-2">
          <h3 className="font-medium leading-tight line-clamp-2">{conversation.title}</h3>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{getRelativeTime(conversation.updatedAt)}</span>
            {conversation.filters?.categories && conversation.filters.categories.length > 0 && (
              <>
                <span>•</span>
                <span className="truncate">{conversation.filters.categories.join(", ")}</span>
              </>
            )}
          </div>
        </div>
      </Link>

      {/* Menu */}
      {!isSelectMode && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100">
              <MoreVertical className="h-4 w-4" />
              <span className="sr-only">More options</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>
              <Edit2 className="mr-2 h-4 w-4" />
              Rename
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onDelete} className="text-destructive">
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  )
}
