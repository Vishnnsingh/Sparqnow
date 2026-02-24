import { ChatResponseWithSources } from "@/components/chat/chat-response-with-sources"

export default function ConversationWithSourcesPage({ params }: { params: { id: string } }) {
  return <ChatResponseWithSources conversationId={params.id} />
}
