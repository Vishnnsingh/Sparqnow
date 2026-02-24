# AI SDK Status Audit (Frontend + Backend)

This document answers: **Is `useChat` in `components/chat/chat-with-ai-sdk.tsx` fully functional, or scaffolded for integration?**

## Final Verdict

`useChat` flow is **partially functional**, but **not fully production-ready** yet.  
It is best classified as **integration-stage (scaffold + working prototype)**.

## Frontend Status

### What is working
- `useChat` is implemented in `components/chat/chat-with-ai-sdk.tsx`.
- It sends requests to `/api/chat` and renders streamed messages, loading state, and error state.
- Route exists: `app/chat/ai/page.tsx` renders `ChatWithAISDK`.

### What is incomplete / scaffold-like
- This AI SDK screen is not part of the main user flow from `app/chat/page.tsx` (`ChatWelcome` pushes to `/chat/conversation/demo`, not `/chat/ai`).
- Chat reset uses full page reload (`window.location.reload()`), which is a basic temporary approach.
- Message typing is weak (`message: any`), indicating prototype-level implementation.
- Rich source/citation UI used in main chat flow is implemented in a different component (`chat-response-with-sources.tsx`) that does **not** use `useChat`.

## Backend Status (`app/api/chat/route.ts`)

### What is working
- `/api/chat` accepts two payload styles:
  - direct `{ query, session_id }`
  - AI SDK-style `{ messages }`
- It calls external backend API (`http://98.70.58.228:9001/chat`) and handles non-OK responses.
- For AI SDK requests, it returns a streaming text response via `streamText(...).toTextStreamResponse(...)`.

### What is incomplete / risky for production conversation quality
- AI SDK branch only uses the **last user message** and ignores prior conversation context.
- AI SDK branch generates a **new random session id per request**, so follow-up continuity is weak.
- Streaming uses a **custom mock model wrapper** to chunk plain text (works technically, but signals adapter/scaffold style architecture).
- CORS is open (`*`) and endpoint URL is hardcoded, which is usually temporary/integration setup.

## Related Signals in Codebase

- `README.md` says chat is “ready for Vercel AI SDK integration” (integration language, not fully finished product language).
- `components/chat/chat-response.tsx` still contains explicit TODO + placeholder response text for AI SDK integration.
- Project currently has multiple parallel chat implementations (`chat-response`, `chat-response-with-sources`, `chat-with-ai-sdk`), showing transition state.

## Backend Connection Clarification (Your Question)

`app/api/chat/route.ts` connects to SparqNow-AI by making an HTTP POST to:

- `http://98.70.58.228:9001/chat`

It does this in `callExternalAPI(query, sessionId)` and sends:

- `query`
- `session_id`

There is no direct Qdrant query logic in this frontend repo route (no Qdrant client/endpoint usage found).  
So if Qdrant is used, it is behind the SparqNow-AI backend service at `98.70.58.228:9001/chat`, not directly from this Next.js route.

## Next.js Version Confirmation

Exact installed Next.js version in `package.json` is:

- `next: 16.0.10`

This is the concrete version currently pinned by the project (not just a major version estimate).

## Migration From v1 (`chatApi.js`) Clarification

Current repo does not contain an original `chatApi.js` file to do a line-by-line migration diff.  
Based on available code, citation parsing appears **rewritten in TypeScript**, not a direct preserved one-file port:

- Parsing logic exists in TS components (`app/chat/conversation/demo/page.tsx` and `components/chat/chat-response-with-sources.tsx`).
- The same high-level behavior is present (map `claims` + `video_resources` into citations/sources), but implementation is adapted and duplicated across new TS files.
- This indicates a reimplementation with similar intent, rather than a strict carry-forward of one original JS parser module.

## Practical Conclusion

- **Frontend answer:** `useChat` implementation is real and runnable, but currently more like a separate integration/prototype path than the finalized primary chat experience.
- **Backend answer:** API route supports `useChat`, but conversation memory/session handling in AI SDK mode is not fully mature for production-grade multi-turn chat.

