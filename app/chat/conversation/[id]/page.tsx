import { ChatResponse } from "@/components/chat/chat-response"

export default function ConversationPage({ params }: { params: { id: string } }) {
  return <ChatResponse conversationId={params.id} />
}
