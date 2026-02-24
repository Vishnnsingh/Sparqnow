"use client"

import * as React from "react"
import { useChat } from "@ai-sdk/react"
import { ArrowLeft, MoreVertical, Trash2, Send } from "lucide-react"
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
import { LoadingState } from "@/components/chat/loading-states"
import { ErrorState } from "@/components/chat/error-states"

export function ChatWithAISDK() {
  const { messages, input, handleInputChange, handleSubmit, isLoading, error } = useChat({
    api: "/api/chat",
  })

  const messagesEndRef = React.useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  React.useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleClearChat = () => {
    if (confirm("Are you sure you want to clear this conversation?")) {
      window.location.reload()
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
          {messages.map((message: any) => (
            <ChatMessageItem key={message.id} message={message} />
          ))}
          {isLoading && <LoadingState type="thinking" />}
          {error && <ErrorState type="system-error" onRetry={() => window.location.reload()} />}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="border-t bg-background">
        <div className="mx-auto max-w-3xl px-4 py-4">
          <form onSubmit={handleSubmit} className="relative">
            <Input
              value={input}
              onChange={handleInputChange}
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
    </div>
  )
}
