"use client"

import * as React from "react"
import { Mic, MicOff, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void
  className?: string
}

export function VoiceInputButton({ onTranscript, className }: VoiceInputButtonProps) {
  const [isListening, setIsListening] = React.useState(false)
  const [isProcessing, setIsProcessing] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const recognitionRef = React.useRef<any>(null)

  React.useEffect(() => {
    // Check if browser supports Web Speech API
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition()
        recognitionRef.current.continuous = false
        recognitionRef.current.interimResults = false
        recognitionRef.current.lang = "en-US"

        recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript
          console.log("[v0] Voice transcript:", transcript)
          onTranscript(transcript)
          setIsListening(false)
          setIsProcessing(false)
        }

        recognitionRef.current.onerror = (event: any) => {
          console.error("[v0] Voice recognition error:", event.error)
          setError(event.error)
          setIsListening(false)
          setIsProcessing(false)
        }

        recognitionRef.current.onend = () => {
          setIsListening(false)
          setIsProcessing(false)
        }
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [onTranscript])

  const handleToggle = () => {
    if (!recognitionRef.current) {
      setError("Voice input not supported in this browser")
      return
    }

    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    } else {
      setError(null)
      setIsListening(true)
      setIsProcessing(true)
      recognitionRef.current.start()
    }
  }

  return (
    <div className="relative">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={handleToggle}
        className={cn("h-9 w-9 rounded-lg", isListening && "text-sparq bg-sparq/10", className)}
        disabled={isProcessing && !isListening}
      >
        {isProcessing && !isListening ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : isListening ? (
          <MicOff className="h-4 w-4 animate-pulse" />
        ) : (
          <Mic className="h-4 w-4" />
        )}
        <span className="sr-only">{isListening ? "Stop recording" : "Start voice input"}</span>
      </Button>

      {/* Listening indicator */}
      {isListening && (
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-sparq px-3 py-1 text-xs text-white shadow-lg">
          Listening...
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full border-4 border-transparent border-t-sparq" />
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-destructive px-3 py-1 text-xs text-white shadow-lg">
          {error}
        </div>
      )}
    </div>
  )
}
