export interface Expert {
  id: string
  name: string
  handle: string
  title: string
  bio?: string
  avatar?: string
  verified: boolean
  available: boolean
  contentCount: number
  category: string
}

export interface Collection {
  id: string
  name: string
  expertCount: number
  description?: string
}

export interface VideoSource {
  id: string
  citationNumber: number
  videoTitle: string
  channelName: string
  publishDate: string
  timestamp: string
  timestampSeconds: number
  thumbnailUrl: string
  youtubeUrl: string
  viewCount?: number
  transcript?: string
  videoId?: string
  date?: string
  expertName?: string
  expertCredentials?: string
  expertAvatar?: string
  quote?: string
}

export interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  sources?: VideoSource[]
  sourceCount?: {
    videoCount: number
    expertCount: number
    timeframe: string
    primaryExpert?: string
    primaryExpertAvatar?: string
  }
  apiClaims?: Array<{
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
}

export interface ChatConversation {
  id: string
  title: string
  messages: ChatMessage[]
  expertContext?: Expert
  createdAt: Date
  updatedAt: Date
  filters?: ChatFilters
}

export interface ChatFilters {
  expertScope?: "all" | "collection" | "single" | null
  expertId?: string
  collectionId?: string
  categories?: string[]
  category?: string | null
  speakers?: string[]
  timeframe?: string | null
  dateRange?: {
    start: Date
    end: Date
  }
}

export interface SuggestedQuestion {
  id: string
  question: string
  category?: string
  expertId?: string
}

export interface MentionItem {
  id: string
  type: "expert" | "collection"
  name: string
  subtitle?: string
  handle?: string
  icon?: string
  contentCount?: number
  available: boolean
}

export interface SourceCitation {
  citationNumber: number
  speaker: string
  quote: string
  timestamp: string
  timestampSeconds: number
}

export interface Source {
  id: string
  citationNumber: number
  citationNumbers?: number[] // Multiple citations from the same source
  citations?: SourceCitation[] // Detailed citation quotes
  title: string
  expert: Expert
  thumbnail: string
  duration: string
  timestamp: string
  date: string
  type: "video" | "article"
  url: string
  channelName?: string
  channelIcon?: string
  speakers?: string[]
  categories?: string[]
  keywords?: string[]
  readTime?: number
}

export interface ChatHistory {
  id: string
  title: string
  preview: string
  timestamp: Date
  expert: Expert
  category: string
  messageCount: number
  hasFollowUp: boolean
}
