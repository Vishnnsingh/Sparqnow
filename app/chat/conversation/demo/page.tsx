"use client"
import { ChatResponseWithSources } from "@/components/chat/chat-response-with-sources"
import { useSearchParams } from "next/navigation"
import { useEffect, useState, useRef, Suspense } from "react"
import type { ChatMessage, Source } from "@/lib/types"

interface ApiResponse {
  answer: {
    answer_text: string
    claims: Array<{
      claim: string
      citations: Array<{
        video_id: string
        speaker: string
        timestamp_seconds: number | null
        url: string
        confidence: number
        chunk_text: string
        citation_id: number
      }>
    }>
    video_resources: Array<{
      video_id: string
      title: string
      speaker: string
      url: string
      thumbnail_url: string
      citation_count: number
    }>
    related_questions: string[]
  }
  session_id: string
}

function DemoConversationContent() {
  const searchParams = useSearchParams()
  const query = searchParams.get("query")
  const sessionId = searchParams.get("session_id")
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [sources, setSources] = useState<Source[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [relatedQuestions, setRelatedQuestions] = useState<string[]>([])
  const fetchedRef = useRef<string>("")

  useEffect(() => {
    const fetchKey = `${query}_${sessionId}`
    if (query && sessionId && fetchedRef.current !== fetchKey && !isLoading) {
      fetchedRef.current = fetchKey
      fetchChatResponse(query, sessionId)
    }
  }, [query, sessionId, isLoading])

  const fetchChatResponse = async (query: string, sessionId: string) => {
    setIsLoading(true)
    
    // Add user message immediately so chat interface is shown
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: query,
      timestamp: new Date(),
    }
    setMessages([userMessage])
    
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query,
          session_id: sessionId,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to fetch chat response")
      }

      const data: ApiResponse = await response.json()

      // Validate response structure
      if (!data || !data.answer) {
        console.error("Invalid API response structure:", data)
        throw new Error("Invalid response from API: missing answer field")
      }

      if (!data.answer.answer_text) {
        console.error("Missing answer_text in response:", data)
        throw new Error("Invalid response from API: missing answer_text")
      }

      // Parse answer_text to extract citations and create sources
      const answerText = data.answer.answer_text
      const videoResources = data.answer.video_resources || []
      const claims = data.answer.claims || []

      // Map video_resources to Source type
      const mappedSources: Source[] = videoResources.map((video: any, index: number) => {
        try {
          // Find claims that reference this video
          const relatedClaims = claims.filter((claim: any) =>
            claim.citations?.some((citation: any) => citation.video_id === video.video_id)
          )

          // Extract citation numbers from related claims
          const citationNumbers: number[] = []
          relatedClaims.forEach((claim: any) => {
            claim.citations?.forEach((citation: any) => {
              if (citation.video_id === video.video_id && citation.citation_id && !citationNumbers.includes(citation.citation_id)) {
                citationNumbers.push(citation.citation_id)
              }
            })
          })

          // Get first citation for quote
          const firstCitation = relatedClaims[0]?.citations?.[0]

          // Parse timestamp safely
          let timestampStr = "00:00"
          if (firstCitation?.timestamp_seconds != null) {
            const minutes = Math.floor(firstCitation.timestamp_seconds / 60)
            const seconds = firstCitation.timestamp_seconds % 60
            timestampStr = `${minutes}:${String(seconds).padStart(2, "0")}`
          }

          // Extract video ID from URL safely
          let videoId = video.video_id || ""
          if (video.url && video.url.includes("v=")) {
            const urlMatch = video.url.match(/[?&]v=([^&]+)/)
            if (urlMatch) {
              videoId = urlMatch[1]
            }
          }

          return {
            id: video.video_id || `video_${index}`,
            citationNumber: citationNumbers[0] || index + 1,
            citationNumbers: citationNumbers.length > 0 ? citationNumbers : [index + 1],
            citations: relatedClaims.flatMap((claim: any) =>
              (claim.citations || [])
                .filter((c: any) => c.video_id === video.video_id)
                .map((c: any) => {
                  const ts = c.timestamp_seconds || 0
                  const mins = Math.floor(ts / 60)
                  const secs = ts % 60
                  return {
                    citationNumber: c.citation_id || 0,
                    speaker: c.speaker || video.speaker || "Unknown",
                    quote: c.chunk_text || claim.claim || "",
                    timestamp: `${mins}:${String(secs).padStart(2, "0")}`,
                    timestampSeconds: ts,
                  }
                })
            ),
            title: video.title || "Untitled Video",
            expert: {
              id: video.video_id || `expert_${index}`,
              name: video.speaker || "Unknown",
              handle: video.video_id || `handle_${index}`,
              title: video.speaker || "Expert",
              verified: false,
              available: true,
              contentCount: 0,
              category: "",
            },
            thumbnail: video.thumbnail_url || "",
            duration: "",
            timestamp: timestampStr,
            date: new Date().toISOString().split("T")[0],
            type: "video" as const,
            url: video.url || "",
            channelName: video.speaker || "Unknown",
          }
        } catch (err) {
          console.error(`Error processing video ${index}:`, err)
          // Return a minimal valid source object
          return {
            id: video.video_id || `video_${index}`,
            citationNumber: index + 1,
            citationNumbers: [index + 1],
            citations: [],
            title: video.title || "Untitled Video",
            expert: {
              id: video.video_id || `expert_${index}`,
              name: video.speaker || "Unknown",
              handle: video.video_id || `handle_${index}`,
              title: video.speaker || "Expert",
              verified: false,
              available: true,
              contentCount: 0,
              category: "",
            },
            thumbnail: video.thumbnail_url || "",
            duration: "",
            timestamp: "00:00",
            date: new Date().toISOString().split("T")[0],
            type: "video" as const,
            url: video.url || "",
            channelName: video.speaker || "Unknown",
          }
        }
      })

      // Create assistant message with sources
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: answerText,
        timestamp: new Date(),
        sourceCount: {
          videoCount: videoResources.length,
          expertCount: new Set(videoResources.map((v) => v.speaker)).size,
          timeframe: "Last 30 days",
        },
        sources: mappedSources.map((source) => ({
          id: source.id,
          citationNumber: source.citationNumber,
          videoTitle: source.title,
          channelName: source.channelName || source.expert.name,
          publishDate: source.date,
          timestamp: source.timestamp,
          timestampSeconds: (() => {
            if (source.citations?.[0]?.timestampSeconds != null) {
              return source.citations[0].timestampSeconds
            }
            try {
              const [mins, secs] = source.timestamp.split(":").map(Number.parseInt)
              if (!isNaN(mins) && !isNaN(secs)) {
                return mins * 60 + secs
              }
            } catch (e) {
              console.warn("Error parsing timestamp:", source.timestamp)
            }
            return 0
          })(),
          thumbnailUrl: source.thumbnail,
          youtubeUrl: source.url,
          videoId: (() => {
            if (source.url && source.url.includes("v=")) {
              const match = source.url.match(/[?&]v=([^&]+)/)
              return match ? match[1] : source.id
            }
            return source.id
          })(),
          date: source.date,
          expertName: source.expert.name,
          expertCredentials: source.expert.title,
          expertAvatar: source.expert.avatar,
          quote: source.citations?.[0]?.quote || "",
        })),
        apiClaims: claims,
      }

      setMessages((prev) => {
        // Update messages: keep user message, add assistant message
        const existingUserMessage = prev.find(m => m.role === "user" && m.content === query)
        if (existingUserMessage) {
          return [existingUserMessage, assistantMessage]
        }
        return [userMessage, assistantMessage]
      })
      setSources(mappedSources)
      setRelatedQuestions(data.answer.related_questions || [])
      
      console.log("Successfully processed API response:", {
        answerTextLength: answerText.length,
        videoResourcesCount: videoResources.length,
        claimsCount: claims.length,
        relatedQuestionsCount: data.answer.related_questions?.length || 0,
      })
      
      // Store related questions in URL for persistence
      if (data.answer.related_questions && data.answer.related_questions.length > 0) {
        const relatedQs = data.answer.related_questions.join(",")
        const newUrl = `/chat/conversation/demo?query=${encodeURIComponent(query)}&session_id=${sessionId}&related_questions=${encodeURIComponent(relatedQs)}`
        window.history.replaceState({}, "", newUrl)
      }
    } catch (error) {
      console.error("Error fetching chat response:", error)
      console.error("Error details:", error instanceof Error ? error.message : String(error))
      
      // Show error message
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        role: "user",
        content: query,
        timestamp: new Date(),
      }
      
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `Sorry, I encountered an error while processing your request. ${error instanceof Error ? error.message : "Please try again."}`,
        timestamp: new Date(),
      }
      
      setMessages((prev) => {
        // Update messages: keep user message, add error message
        const existingUserMessage = prev.find(m => m.role === "user" && m.content === query)
        if (existingUserMessage) {
          return [existingUserMessage, errorMessage]
        }
        return [userMessage, errorMessage]
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex h-screen flex-col">
      <ChatResponseWithSources
        messages={messages}
        sources={sources}
        relatedQuestions={relatedQuestions.length > 0 ? relatedQuestions : searchParams.get("related_questions")?.split(",").filter(Boolean) || []}
        apiClaims={messages.find((m) => m.role === "assistant")?.apiClaims || []}
        isLoading={isLoading}
      />
    </div>
  )
}

export default function DemoConversationPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    }>
      <DemoConversationContent />
    </Suspense>
  )
}
