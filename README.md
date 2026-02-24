# SPARQNOW Chat Interface

Production-ready chat interface for SPARQNOW.ai built with React, TypeScript, Tailwind CSS, and shadcn/ui.

## Features

### Screens
- **Screen 1A**: Generic Welcome Screen with @mention autocomplete and suggested questions
- **Screen 1B**: Expert-Focused Welcome Screen with expert context card
- **Screen 2**: Chat Response View with inline citations and source count transparency
- **Screen 3**: Chat Response with Sources Panel (desktop sidebar, mobile overlay)
- **Screen 4**: Chat History with search, filters, and multi-select

### Interaction Patterns
- **@Mention Autocomplete**: Fuzzy search for experts and collections with keyboard navigation
- **Citation Modal**: Click citations to view source details with YouTube timestamps
- **Voice Input**: Web Speech API integration (Chrome/Safari)
- **Error States**: No results, limited coverage, expert unavailable, system/network errors, rate limiting
- **Loading States**: Thinking animation, streaming response, skeleton loaders

### Tech Stack
- React 19 with TypeScript
- Next.js 16 (App Router)
- Tailwind CSS v4
- shadcn/ui (New York compact style)
- Lucide React icons
- Vercel AI SDK (useChat hook)
- React Markdown for message rendering

### Design System
- **Colors**: SPARQ Purple (#34268B), NOW Pink (#B8307D)
- **Fonts**: Inter (primary), Poppins (brand/logo)
- **Theme**: Class-based dark/light mode (not media queries)
- **Spacing**: New York compact variant

## Getting Started

\`\`\`bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
\`\`\`

## Integration Notes

### Vercel AI SDK
The chat functionality is ready for Vercel AI SDK integration. See `/app/api/chat/route.ts` for the API route setup and `/components/chat/chat-with-ai-sdk.tsx` for the client implementation.

### Environment Variables
\`\`\`env
# Add your AI provider API keys (uses Vercel AI Gateway by default)
# No additional configuration needed for OpenAI, Anthropic, Fireworks, AWS Bedrock, Google Vertex
\`\`\`

### Source Count Transparency
Every AI response displays: "Based on [X] videos from [Y] experts ([timeframe])"
- Plain text format (no badges/icons)
- Automatic timeframe calculation
- Quality note shown when coverage is sparse (<5 videos OR <3 experts)

## Project Structure

\`\`\`
app/
  chat/                    # Chat routes
    page.tsx              # Welcome screen
    expert/[handle]/      # Expert-focused welcome
    conversation/[id]/    # Chat response view
    history/              # Chat history
  api/chat/               # AI SDK route handler

components/
  chat/                   # Chat-specific components
    chat-welcome.tsx
    chat-response.tsx
    chat-message-item.tsx
    sources-panel.tsx
    citation-modal.tsx
    mention-autocomplete.tsx
    error-states.tsx
    loading-states.tsx
  ui/                     # shadcn/ui components

lib/
  types.ts               # TypeScript interfaces
\`\`\`

## Key Features Per Specification

- ✅ Source count transparency (non-negotiable)
- ✅ Vercel AI SDK integration
- ✅ Class-based dark mode
- ✅ Mobile-responsive with overlay sources panel
- ✅ Inline citations with click handlers
- ✅ @mention autocomplete with keyboard nav
- ✅ Expert-focused and generic welcome screens
- ✅ Chat history with search and filters
- ✅ Error handling and loading states
- ✅ Citation-source highlighting on hover
- ✅ Voice input support (Web Speech API)

## Browser Support

- Chrome/Edge: Full support including voice input
- Safari: Full support including voice input
- Firefox: Limited voice input, all other features work

## License

Proprietary - SPARQNOW.ai
