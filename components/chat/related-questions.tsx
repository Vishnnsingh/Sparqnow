"use client"

import * as React from "react"
import { CornerDownRight } from "lucide-react"

interface RelatedQuestionsProps {
  questions: string[]
  onQuestionClick: (question: string) => void
}

export function RelatedQuestions({ questions, onQuestionClick }: RelatedQuestionsProps) {
  if (questions.length === 0) return null

  return (
    <div className="mt-6">
      <h3 className="text-lg font-semibold mb-4">Related</h3>
      <div className="divide-y divide-border">
        {questions.map((question, index) => (
          <button
            key={index}
            onClick={() => onQuestionClick(question)}
            className="flex w-full items-center gap-3 py-4 text-left hover:bg-accent/50 transition-colors -mx-2 px-2 rounded-lg"
          >
            <CornerDownRight className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
            <span className="text-foreground font-medium">{question}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
