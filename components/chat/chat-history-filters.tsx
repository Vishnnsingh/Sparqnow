"use client"
import {
  X,
  FileText,
  Search,
  Users,
  Grid,
  Tag,
  Building2,
  UserCheck,
  Archive,
  Calendar,
  Eye,
  ThumbsUp,
  MessageSquare,
  Clock,
} from "lucide-react"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Slider } from "@/components/ui/slider"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import type { ChatFilters } from "@/lib/types"
import { MOCK_EXPERTS } from "@/lib/mock-data"

const FILTER_CATEGORIES = [
  { id: "type", label: "Type", icon: FileText },
  { id: "content", label: "Content", icon: Search },
  { id: "speakers", label: "Speakers", icon: Users },
  { id: "categories", label: "Categories", icon: Grid },
  { id: "keywords", label: "Keywords", icon: Tag },
  { id: "entities", label: "Entities", icon: Building2 },
  { id: "mentioned", label: "Mentioned", icon: UserCheck },
  { id: "channel", label: "Channel", icon: Archive },
  { id: "published", label: "Published", icon: Calendar },
  { id: "views", label: "Views", icon: Eye },
  { id: "likes", label: "Likes", icon: ThumbsUp },
  { id: "comments", label: "Comments", icon: MessageSquare },
  { id: "duration", label: "Duration", icon: Clock },
]

const CATEGORIES = ["Markets", "Technology", "AI", "Climate", "Politics", "Healthcare", "Economics", "Crypto"]

const TIMEFRAME_OPTIONS = [
  { value: "last-7-days", label: "Last 7 days" },
  { value: "last-30-days", label: "Last 30 days" },
  { value: "last-3-months", label: "Last 3 months" },
  { value: "last-6-months", label: "Last 6 months" },
  { value: "last-year", label: "Last year" },
  { value: "all-time", label: "All time" },
  { value: "custom", label: "Custom range" },
]

interface ChatHistoryFiltersProps {
  filters: ChatFilters
  onFilterChange: (filters: ChatFilters) => void
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ChatHistoryFilters({ filters, onFilterChange, open, onOpenChange }: ChatHistoryFiltersProps) {
  const [activeSection, setActiveSection] = React.useState<string | null>(null)
  const [selectedSpeakers, setSelectedSpeakers] = React.useState<string[]>(filters.speakers || [])
  const [selectedCategory, setSelectedCategory] = React.useState<string | undefined>(filters.category)
  const [selectedTimeframe, setSelectedTimeframe] = React.useState<string>("all-time")
  const [customRange, setCustomRange] = React.useState<[number, number]>([291, 571])
  const [speakerSearch, setSpeakerSearch] = React.useState("")

  const filteredExperts = React.useMemo(() => {
    if (!speakerSearch) return MOCK_EXPERTS
    return MOCK_EXPERTS.filter((expert) => expert.name.toLowerCase().includes(speakerSearch.toLowerCase()))
  }, [speakerSearch])

  const handleSpeakerToggle = (expertId: string) => {
    setSelectedSpeakers((prev) => {
      if (prev.includes(expertId)) {
        return prev.filter((id) => id !== expertId)
      }
      return [...prev, expertId]
    })
  }

  const handleSpeakerRemove = (expertId: string) => {
    setSelectedSpeakers((prev) => prev.filter((id) => id !== expertId))
  }

  const handleCategoryToggle = (category: string) => {
    setSelectedCategory((prev) => (prev === category ? undefined : category))
  }

  const handleApply = () => {
    const newFilters: ChatFilters = { ...filters }

    if (activeSection === "speakers") {
      newFilters.speakers = selectedSpeakers.length > 0 ? selectedSpeakers : undefined
    } else if (activeSection === "categories") {
      newFilters.category = selectedCategory
    } else if (activeSection === "published") {
      newFilters.timeframe = selectedTimeframe
    }

    onFilterChange(newFilters)
    onOpenChange(false)
    setActiveSection(null)
  }

  const handleCancel = () => {
    setSelectedSpeakers(filters.speakers || [])
    setSelectedCategory(filters.category)
    setActiveSection(null)
  }

  const renderFilterContent = () => {
    if (!activeSection) {
      return (
        <>
          <DialogHeader className="px-6 py-4 border-b">
            <DialogTitle className="text-lg font-semibold text-sparq">Filter</DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <div className="p-2">
              {FILTER_CATEGORIES.map((category) => {
                const Icon = category.icon
                return (
                  <button
                    key={category.id}
                    onClick={() => setActiveSection(category.id)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/50 rounded-md transition-colors"
                  >
                    <Icon className="h-5 w-5 text-sparq" />
                    <span className="text-base font-medium text-sparq">{category.label}</span>
                  </button>
                )
              })}
            </div>
          </ScrollArea>
        </>
      )
    }

    if (activeSection === "speakers") {
      return (
        <>
          <DialogHeader className="px-6 py-4 border-b">
            <div className="flex items-center gap-3">
              <button onClick={handleCancel} className="hover:bg-muted rounded-md p-1">
                <X className="h-5 w-5" />
              </button>
              <DialogTitle className="text-lg font-semibold text-sparq">Speakers</DialogTitle>
            </div>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <div className="p-6 space-y-6">
              <Input
                placeholder="Add speakers..."
                value={speakerSearch}
                onChange={(e) => setSpeakerSearch(e.target.value)}
                className="h-11"
              />

              {selectedSpeakers.length > 0 && (
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-muted-foreground">Selected</Label>
                  <div className="flex flex-wrap gap-2">
                    {selectedSpeakers.map((speakerId) => {
                      const speaker = MOCK_EXPERTS.find((e) => e.id === speakerId)
                      if (!speaker) return null
                      return (
                        <Badge key={speakerId} className="gap-2 px-3 py-1.5 bg-sparq hover:bg-sparq text-white">
                          {speaker.name}
                          <button
                            onClick={() => handleSpeakerRemove(speakerId)}
                            className="hover:bg-white/20 rounded-full"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      )
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <Label className="text-sm font-medium text-muted-foreground">Suggestions</Label>
                <div className="space-y-2">
                  {filteredExperts.map((expert) => (
                    <div key={expert.id} className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-3 flex-1">
                        <Checkbox
                          id={expert.id}
                          checked={selectedSpeakers.includes(expert.id)}
                          onCheckedChange={() => handleSpeakerToggle(expert.id)}
                        />
                        <Label htmlFor={expert.id} className="text-base font-medium text-sparq cursor-pointer flex-1">
                          {expert.name}
                        </Label>
                      </div>
                      <span className="text-sm text-muted-foreground">({expert.contentCount})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ScrollArea>

          <div className="border-t px-6 py-4 flex items-center justify-between">
            <Button variant="ghost" onClick={handleCancel} className="text-base">
              Cancel
            </Button>
            <Button onClick={handleApply} className="bg-sparq hover:bg-sparq/90 text-white px-8">
              Apply
            </Button>
          </div>
        </>
      )
    }

    if (activeSection === "categories") {
      return (
        <>
          <DialogHeader className="px-6 py-4 border-b">
            <div className="flex items-center gap-3">
              <button onClick={handleCancel} className="hover:bg-muted rounded-md p-1">
                <X className="h-5 w-5" />
              </button>
              <DialogTitle className="text-lg font-semibold text-sparq">Categories</DialogTitle>
            </div>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <div className="p-6 space-y-2">
              {CATEGORIES.map((category) => (
                <div key={category} className="flex items-center py-2">
                  <Checkbox
                    id={`cat-${category}`}
                    checked={selectedCategory === category}
                    onCheckedChange={() => handleCategoryToggle(category)}
                  />
                  <Label htmlFor={`cat-${category}`} className="ml-3 text-base font-medium text-sparq cursor-pointer">
                    {category}
                  </Label>
                </div>
              ))}
            </div>
          </ScrollArea>

          <div className="border-t px-6 py-4 flex items-center justify-between">
            <Button variant="ghost" onClick={handleCancel} className="text-base">
              Cancel
            </Button>
            <Button onClick={handleApply} className="bg-sparq hover:bg-sparq/90 text-white px-8">
              Apply
            </Button>
          </div>
        </>
      )
    }

    if (activeSection === "published") {
      return (
        <>
          <DialogHeader className="px-6 py-4 border-b">
            <div className="flex items-center gap-3">
              <button onClick={handleCancel} className="hover:bg-muted rounded-md p-1">
                <X className="h-5 w-5" />
              </button>
              <DialogTitle className="text-lg font-semibold text-sparq">Published</DialogTitle>
            </div>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <div className="p-6 space-y-6">
              <RadioGroup value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
                {TIMEFRAME_OPTIONS.map((option) => (
                  <div key={option.value} className="flex items-center space-x-2 py-2">
                    <RadioGroupItem value={option.value} id={option.value} />
                    <Label htmlFor={option.value} className="text-base font-medium text-sparq cursor-pointer">
                      {option.label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>

              {selectedTimeframe === "custom" && (
                <div className="space-y-4 pt-4 border-t">
                  <div className="text-center space-y-1">
                    <div className="text-base font-semibold">
                      {customRange[0]} days ago - {customRange[1]} days ago
                    </div>
                    <div className="text-sm text-muted-foreground">Published between</div>
                  </div>

                  <Slider
                    value={customRange}
                    onValueChange={(value) => setCustomRange(value as [number, number])}
                    min={0}
                    max={730}
                    step={1}
                    className="w-full"
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Minimum</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={customRange[0]}
                          onChange={(e) => setCustomRange([Number.parseInt(e.target.value) || 0, customRange[1]])}
                          className="h-11"
                        />
                        <span className="text-sm text-muted-foreground">days</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Maximum</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={customRange[1]}
                          onChange={(e) => setCustomRange([customRange[0], Number.parseInt(e.target.value) || 730])}
                          className="h-11"
                        />
                        <span className="text-sm text-muted-foreground">days</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="border-t px-6 py-4 flex items-center justify-between">
            <Button variant="ghost" onClick={handleCancel} className="text-base">
              Cancel
            </Button>
            <Button onClick={handleApply} className="bg-sparq hover:bg-sparq/90 text-white px-8">
              Apply
            </Button>
          </div>
        </>
      )
    }

    return null
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl p-0 gap-0">{renderFilterContent()}</DialogContent>
    </Dialog>
  )
}
