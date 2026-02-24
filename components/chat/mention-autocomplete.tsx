"use client"

import * as React from "react"
import { Check, User, FolderTree } from "lucide-react"
import type { MentionItem } from "@/lib/types"
import { MOCK_EXPERTS } from "@/lib/mock-data"

const MOCK_MENTIONS: MentionItem[] = [
  ...MOCK_EXPERTS.map((expert) => ({
    id: expert.id,
    type: "expert" as const,
    name: expert.name,
    handle: expert.handle,
    subtitle: expert.title,
    contentCount: expert.contentCount * 7,
    available: expert.available,
  })),
  {
    id: "collection-1",
    type: "collection" as const,
    name: "Top Macro Investors",
    handle: "TopMacroInvestors",
    subtitle: "12 experts",
    contentCount: 1240 * 7,
    available: true,
  },
  {
    id: "collection-2",
    type: "collection" as const,
    name: "AI Researchers",
    handle: "AIResearchers",
    subtitle: "8 experts",
    contentCount: 456 * 7,
    available: true,
  },
  {
    id: "collection-3",
    type: "collection" as const,
    name: "Mag7CEOs",
    handle: "Mag7CEOs",
    subtitle: "7 experts",
    contentCount: 120 * 7,
    available: true,
  },
]

interface MentionAutocompleteProps {
  query: string
  onSelect: (handle: string) => void
  onClose: () => void
}

export function MentionAutocomplete({ query, onSelect, onClose }: MentionAutocompleteProps) {
  const [selectedIndex, setSelectedIndex] = React.useState(0)

  // Filter mentions based on query
  const filteredMentions = React.useMemo(() => {
    if (!query) return MOCK_MENTIONS.slice(0, 8)
    const lowerQuery = query.toLowerCase()
    return MOCK_MENTIONS.filter(
      (m) => m.name.toLowerCase().includes(lowerQuery) || m.handle.toLowerCase().includes(lowerQuery),
    ).slice(0, 8)
  }, [query])

  // Keyboard navigation
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelectedIndex((prev) => (prev < filteredMentions.length - 1 ? prev + 1 : prev))
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev))
      } else if (e.key === "Enter" && filteredMentions[selectedIndex]) {
        e.preventDefault()
        if (filteredMentions[selectedIndex].available) {
          onSelect(filteredMentions[selectedIndex].handle)
        }
      } else if (e.key === "Escape") {
        e.preventDefault()
        onClose()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [filteredMentions, selectedIndex, onSelect, onClose])

  // Reset selected index when filtered mentions change
  React.useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  if (filteredMentions.length === 0) {
    return (
      <div className="absolute top-full left-0 right-0 z-50 mt-2 rounded-lg border bg-popover p-4 shadow-lg">
        <p className="text-sm text-muted-foreground">No experts found</p>
      </div>
    )
  }

  return (
    <div className="absolute top-full left-0 right-0 z-50 mt-2 max-h-80 overflow-y-auto rounded-lg border bg-popover shadow-lg">
      {filteredMentions.map((mention, index) => (
        <button
          key={mention.id}
          onClick={() => {
            if (mention.available) {
              onSelect(mention.handle)
            }
          }}
          onMouseEnter={() => setSelectedIndex(index)}
          disabled={!mention.available}
          className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
            index === selectedIndex ? "bg-accent" : "hover:bg-accent/50"
          } ${!mention.available ? "cursor-not-allowed opacity-50" : ""}`}
        >
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-full ${
              mention.type === "expert" ? "bg-sparq" : "bg-now"
            }`}
          >
            {mention.type === "expert" ? (
              <User className="h-5 w-5 text-white" />
            ) : (
              <FolderTree className="h-5 w-5 text-white" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium truncate">{mention.name}</p>
              {mention.type === "expert" && mention.available && <Check className="h-3 w-3 text-sparq" />}
            </div>
            <p className="text-xs text-muted-foreground truncate">{mention.subtitle}</p>
          </div>
          <div className="text-xs text-muted-foreground shrink-0">{mention.contentCount.toLocaleString()} Insights</div>
        </button>
      ))}
      {filteredMentions.some((m) => !m.available) && (
        <div className="border-t bg-muted/30 px-4 py-2">
          <p className="text-xs text-muted-foreground">Grayed out experts have limited coverage</p>
        </div>
      )}
    </div>
  )
}
