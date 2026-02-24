import { ChatWelcomeExpert } from "@/components/chat/chat-welcome-expert"
import type { Expert } from "@/lib/types"

// Mock data - replace with actual API call
const MOCK_EXPERT: Expert = {
  id: "1",
  name: "Raoul Pal",
  handle: "RaoulPal",
  title: "Macro Investor, CEO & Co-Founder of Real Vision",
  verified: true,
  contentCount: 245,
  categories: ["Markets", "Crypto", "Macro"],
  bio: "Global macro investor and entrepreneur focused on the intersection of finance, business, and digital assets.",
}

export default function ExpertChatPage({ params }: { params: { handle: string } }) {
  // TODO: Fetch expert data based on params.handle
  return <ChatWelcomeExpert expert={MOCK_EXPERT} />
}
