"use client"

import * as React from "react"
import { Search, Mic, Sparkles, ArrowLeft, Check } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MentionAutocomplete } from "@/components/chat/mention-autocomplete"
import type { Expert, SuggestedQuestion } from "@/lib/types"

interface ChatWelcomeExpertProps {
  expert: Expert
  suggestedQuestions?: SuggestedQuestion[]
}

export function ChatWelcomeExpert({ expert, suggestedQuestions }: ChatWelcomeExpertProps) {
  const [input, setInput] = React.useState("")
  const [showMentions, setShowMentions] = React.useState(false)
  const [mentionQuery, setMentionQuery] = React.useState("")
  const [cursorPosition, setCursorPosition] = React.useState(0)
  const inputRef = React.useRef<HTMLInputElement>(null)

  // Default expert-specific questions
  const defaultQuestions: SuggestedQuestion[] = [
    {
      id: "1",
      question: `What is ${expert.name}'s view on the current market conditions?`,
      expertId: expert.id,
    },
    {
      id: "2",
      question: `What predictions has ${expert.name} made recently?`,
      expertId: expert.id,
    },
    {
      id: "3",
      question: `Summarize ${expert.name}'s key insights from the past month`,
      expertId: expert.id,
    },
  ]

  const questions = suggestedQuestions || defaultQuestions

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    console.log("[v0] Submitting expert query:", { input, expertId: expert.id })
    // TODO: Navigate to chat response screen with expert context
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-3xl space-y-8">
        {/* Back to All Experts */}
        <div className="flex items-center">
          <Button variant="ghost" size="sm" asChild className="gap-2 text-muted-foreground hover:text-sparq">
            <Link href="/chat">
              <ArrowLeft className="h-4 w-4" />
              All Experts
            </Link>
          </Button>
        </div>

        {/* Expert Context Card */}
        <div className="rounded-2xl border-2 border-sparq/20 bg-gradient-to-br from-sparq/5 to-now/5 p-6">
          <div className="flex items-start gap-4">
            {/* Expert Photo */}
            <div className="relative shrink-0">
              {expert.photoUrl ? (
                <img
                  src={expert.photoUrl || "/placeholder.svg"}
                  alt={expert.name}
                  className="h-16 w-16 rounded-full object-cover ring-2 ring-sparq/20"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sparq text-xl font-bold text-white">
                  {expert.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)}
                </div>
              )}
              {expert.verified && (
                <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-sparq ring-2 ring-background">
                  <Check className="h-3 w-3 text-white" />
                </div>
              )}
            </div>

            {/* Expert Info */}
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold font-[family-name:var(--font-poppins)]">{expert.name}</h2>
              </div>
              <p className="text-muted-foreground">{expert.title}</p>
              {expert.bio && <p className="text-sm leading-relaxed text-foreground/80">{expert.bio}</p>}
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>{expert.contentCount} videos available</span>
                {expert.categories.length > 0 && (
                  <span className="flex items-center gap-1">
                    {expert.categories.slice(0, 3).map((cat, idx) => (
                      <React.Fragment key={cat}>
                        {idx > 0 && <span>•</span>}
                        <span>{cat}</span>
                      </React.Fragment>
                    ))}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Input Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Input Box */}
          <div className="relative">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                ref={inputRef}
                value={input}
                onChange={handleInputChange}
                placeholder="Ask anything..."
                className="h-14 pl-12 pr-24 text-base rounded-2xl border-2 focus-visible:ring-2 focus-visible:ring-sparq"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-lg text-muted-foreground hover:text-sparq"
                >
                  <Mic className="h-4 w-4" />
                  <span className="sr-only">Voice input</span>
                </Button>
                <Button
                  type="submit"
                  size="icon"
                  disabled={!input.trim()}
                  className="h-9 w-9 rounded-lg bg-sparq hover:bg-sparq/90"
                >
                  <Sparkles className="h-4 w-4" />
                  <span className="sr-only">Submit</span>
                </Button>
              </div>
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

          {/* Context Note */}
          <p className="text-sm text-muted-foreground text-center">
            Your question will focus on insights from <span className="font-medium text-sparq">@{expert.handle}</span>.
            Type @ to query other experts.
          </p>
        </form>

        {/* Expert-Specific Suggested Questions */}
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-muted-foreground">Ask {expert.name.split(" ")[0]}:</h2>
          <div className="grid gap-3">
            {questions.map((q) => (
              <button
                key={q.id}
                onClick={() => handleQuestionClick(q.question)}
                className="group flex items-start gap-3 rounded-2xl border bg-card p-4 text-left transition-all hover:border-sparq hover:shadow-md"
              >
                <div className="flex-1">
                  <p className="text-sm leading-relaxed text-card-foreground group-hover:text-sparq">{q.question}</p>
                </div>
                <Sparkles className="h-4 w-4 text-muted-foreground transition-all group-hover:text-sparq" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
