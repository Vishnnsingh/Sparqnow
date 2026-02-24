"use client"

import * as React from "react"
import { ChevronDown, ChevronUp, ArrowRight } from "lucide-react"

interface SuggestedFollowupsProps {
  questions: string[]
  onQuestionClick: (question: string) => void
}

export function SuggestedFollowups({ questions, onQuestionClick }: SuggestedFollowupsProps) {
  const [isExpanded, setIsExpanded] = React.useState(false)

  return (
    <div>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center justify-between text-xs uppercase font-semibold tracking-wide text-muted-foreground hover:text-foreground transition-colors py-1 pl-16"
      >
        <span>Suggestions</span>
        {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
      </button>

      {isExpanded && (
        <div className="space-y-0">
          {questions.map((question, index) => (
            <button
              key={index}
              onClick={() => onQuestionClick(question)}
              className="flex w-full items-start gap-2 rounded-lg py-2 pl-16 pr-1 text-left text-sm hover:bg-accent transition-colors group"
            >
              <ArrowRight className="h-3.5 w-3.5 mt-0.5 flex-shrink-0 text-muted-foreground group-hover:text-foreground transition-colors" />
              <span className="text-foreground/90">{question}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
