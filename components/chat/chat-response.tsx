"use client"

import * as React from "react"
import { ArrowLeft, MoreVertical, Trash2, Send, Sparkles } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ChatMessageItem } from "@/components/chat/chat-message-item"
import { CitationModal } from "@/components/chat/citation-modal"
import type { ChatMessage, VideoSource } from "@/lib/types"

interface ChatResponseProps {
  conversationId: string
}

// Mock data
const MOCK_MESSAGES: ChatMessage[] = [
  {
    id: "1",
    role: "user",
    content: "What are the top macro investors saying about inflation in 2025?",
    timestamp: new Date(),
  },
  {
    id: "2",
    role: "assistant",
    content: `Based on recent analysis from leading macro investors, there are several key perspectives on inflation in 2025:

**Structural vs Transitory Debate**
Many experts like Raoul Pal [1] suggest that we're seeing a transition period where inflation is becoming more structural rather than transitory. The combination of supply chain restructuring and deglobalization [2] is creating persistent price pressures.

**Central Bank Response**
Top investors are watching central bank policy closely. Cathie Wood [3] argues that the Fed may be forced to pivot sooner than expected if inflation starts to moderate, while others believe rates will remain elevated through 2025 [1].

**Investment Implications**
There's broad consensus that traditional 60/40 portfolios need reconsideration [2][4]. Many are looking at real assets, commodities, and digital assets as inflation hedges [1][3].`,
    timestamp: new Date(),
    sourceCount: {
      videoCount: 12,
      expertCount: 4,
      timeframe: "2024-2025",
    },
    sources: [
      {
        id: "1",
        citationNumber: 1,
        videoTitle: "Macro Update: The Great Monetary Inflation",
        channelName: "Real Vision",
        publishDate: "2024-12-15",
        timestamp: "12:34",
        timestampSeconds: 754,
        thumbnailUrl: "/raoul-pal-macro.jpg",
        youtubeUrl: "https://youtube.com/watch?v=example1&t=754s",
        viewCount: 125000,
      },
      {
        id: "2",
        citationNumber: 2,
        videoTitle: "Deglobalization and Its Impact on Markets",
        channelName: "Real Vision",
        publishDate: "2024-11-28",
        timestamp: "8:45",
        timestampSeconds: 525,
        thumbnailUrl: "/macro-economy.jpg",
        youtubeUrl: "https://youtube.com/watch?v=example2&t=525s",
        viewCount: 89000,
      },
      {
        id: "3",
        citationNumber: 3,
        videoTitle: "ARK Invest Big Ideas 2025",
        channelName: "ARK Invest",
        publishDate: "2025-01-03",
        timestamp: "25:12",
        timestampSeconds: 1512,
        thumbnailUrl: "/cathie-wood-ark.jpg",
        youtubeUrl: "https://youtube.com/watch?v=example3&t=1512s",
        viewCount: 234000,
      },
      {
        id: "4",
        citationNumber: 4,
        videoTitle: "Portfolio Construction in High Inflation Era",
        channelName: "Macro Voices",
        publishDate: "2024-12-20",
        timestamp: "18:30",
        timestampSeconds: 1110,
        thumbnailUrl: "/portfolio-inflation.jpg",
        youtubeUrl: "https://youtube.com/watch?v=example4&t=1110s",
        viewCount: 45000,
      },
    ],
  },
]

export function ChatResponse({ conversationId }: ChatResponseProps) {
  const [messages, setMessages] = React.useState<ChatMessage[]>(MOCK_MESSAGES)
  const [input, setInput] = React.useState("")
  const [isLoading, setIsLoading] = React.useState(false)
  const [showSourcesPanel, setShowSourcesPanel] = React.useState(false)
  const [selectedCitation, setSelectedCitation] = React.useState<VideoSource[] | null>(null)
  const messagesEndRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  React.useEffect(() => {
    scrollToBottom()
  }, [messages])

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
    setInput("")
    setIsLoading(true)

    // TODO: Implement actual API call with Vercel AI SDK
    // For now, simulate loading
    setTimeout(() => {
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "This is a placeholder response. Integrate with Vercel AI SDK useChat hook for real streaming.",
        timestamp: new Date(),
        sourceCount: {
          videoCount: 5,
          expertCount: 2,
          timeframe: "2024",
        },
      }
      setMessages((prev) => [...prev, assistantMessage])
      setIsLoading(false)
    }, 1000)
  }

  const handleClearChat = () => {
    if (confirm("Are you sure you want to clear this conversation?")) {
      setMessages([])
      console.log("[v0] Chat cleared")
    }
  }

  const handleCitationClick = (citationNumber: number) => {
    const lastAssistantMessage = messages.filter((m) => m.role === "assistant").pop()
    if (lastAssistantMessage?.sources) {
      const citedSources = lastAssistantMessage.sources.filter((s) => s.citationNumber === citationNumber)
      setSelectedCitation(citedSources)
    }
  }

  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <header className="flex items-center justify-between border-b bg-background px-4 py-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild className="h-9 w-9">
            <Link href="/chat/history">
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only">Back to history</span>
            </Link>
          </Button>
          <h1 className="text-lg font-semibold">SPARQNOW Ask</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={handleClearChat} className="gap-2">
            <Trash2 className="h-4 w-4" />
            Clear Chat
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <MoreVertical className="h-4 w-4" />
                <span className="sr-only">More options</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Share Conversation</DropdownMenuItem>
              <DropdownMenuItem>Rename Chat</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive">Delete Conversation</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
          {messages.map((message) => (
            <ChatMessageItem
              key={message.id}
              message={message}
              onCitationClick={handleCitationClick}
              onShowSources={() => setShowSourcesPanel(true)}
            />
          ))}
          {isLoading && (
            <div className="flex items-center gap-3 text-muted-foreground">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sparq/10">
                <Sparkles className="h-4 w-4 animate-pulse text-sparq" />
              </div>
              <p className="text-sm">Analyzing insights...</p>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="border-t bg-background">
        <div className="mx-auto max-w-3xl px-4 py-4">
          <form onSubmit={handleSubmit} className="relative">
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a follow-up..."
              disabled={isLoading}
              className="h-12 pr-12 rounded-xl"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || isLoading}
              className="absolute right-2 top-1/2 h-8 w-8 -translate-y-1/2 rounded-lg bg-sparq hover:bg-sparq/90"
            >
              <Send className="h-4 w-4" />
              <span className="sr-only">Send message</span>
            </Button>
          </form>
        </div>
      </div>

      {/* Citation Modal */}
      {selectedCitation && <CitationModal sources={selectedCitation} onClose={() => setSelectedCitation(null)} />}
    </div>
  )
}
