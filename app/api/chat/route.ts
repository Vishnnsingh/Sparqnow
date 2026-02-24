import { streamText } from "ai"

export const runtime = "nodejs"

// Helper function to call external API
async function callExternalAPI(query: string, sessionId: string) {
  try {
    const response = await fetch("http://98.70.58.228:9001/chat", {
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
      const errorText = await response.text().catch(() => "Unknown error")
      throw new Error(`External API returned status ${response.status}: ${errorText}`)
    }

    const data = await response.json()
    
    // Validate response structure
    if (!data || !data.answer) {
      throw new Error("Invalid API response: missing answer data")
    }

    return data
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Request timeout: The API took too long to respond")
    }
    throw error
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { query, session_id, messages } = body

    // Support both direct API calls and AI SDK format
    if (query && session_id) {
      // Direct API call format (from frontend components)
      const data = await callExternalAPI(query, session_id)

      // Return the response with proper CORS headers
      return new Response(JSON.stringify(data), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      })
    } else if (messages && Array.isArray(messages)) {
      // AI SDK format (from useChat hook)
      // Extract the last user message as the query
      const lastUserMessage = messages.filter((m: any) => m.role === "user").pop()
      if (!lastUserMessage || typeof lastUserMessage.content !== "string") {
        return new Response(JSON.stringify({ error: "No valid user message found" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        })
      }

      // Generate unique session_id
      const sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`

      // Call external API
      const externalData = await callExternalAPI(lastUserMessage.content, sessionId)
      const answerText = externalData.answer?.answer_text || ""

      // Use AI SDK's streamText with a mock model that returns our answer
      // This allows us to use AI SDK's response formatting while using our external API
      const result = streamText({
        model: {
          provider: "custom",
          doStream: async () => {
            // Create a readable stream from the answer text
            const encoder = new TextEncoder()
            let index = 0
            const text = answerText

            return {
              stream: new ReadableStream({
                start(controller) {
                  const sendNextChunk = () => {
                    if (index < text.length) {
                      const chunk = text.slice(index, index + 50)
                      controller.enqueue(encoder.encode(chunk))
                      index += 50
                      setTimeout(sendNextChunk, 20)
                    } else {
                      controller.close()
                    }
                  }
                  sendNextChunk()
                },
              }),
              rawCall: {
                rawPrompt: null,
                rawSettings: {},
              },
            }
          },
        } as any,
        prompt: lastUserMessage.content,
      })

      // Return streaming response with full data accessible
      // Store full response data for access by frontend
      return result.toTextStreamResponse({
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      })
    } else {
      return new Response(JSON.stringify({ error: "query and session_id are required, or messages array" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }
  } catch (error) {
    console.error("[API] Chat error:", error)
    return new Response(JSON.stringify({ error: "Failed to process request", details: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }
}

export async function OPTIONS(req: Request) {
  return new Response(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  })
}
