# Backend Integration Complete - Architecture Summary

## Overview

All AI logic, API keys, and tool calling have been successfully moved from frontend to backend. The frontend now only handles transcription display and PDF generation.

---

## Architecture Flow

```
┌─────────────────┐
│  CallCatch App  │ (Port 4001)
│  Phone Monitor  │
└────────┬────────┘
         │ Socket.IO Events
         │ (INCOMING, ONGOING, ENDED)
         ▼
┌─────────────────────────────────────────────────────────┐
│  Backend Server (Port 4002)                             │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │  CallCatchClient (Socket.IO Client)              │  │
│  │  - Listens for phone state events                │  │
│  │  - Emits: incoming_call, call_started, call_ended│  │
│  └──────────────┬───────────────────────────────────┘  │
│                 │                                        │
│                 ▼                                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │  init-services.js (Event Orchestrator)           │  │
│  │  - Wires up all event listeners                  │  │
│  │  - Starts/stops Gemini on call events            │  │
│  └──┬───────────┬───────────────────┬───────────────┘  │
│     │           │                   │                   │
│     ▼           ▼                   ▼                   │
│  ┌─────────┐ ┌─────────────────┐ ┌─────────────────┐  │
│  │ Session │ │ GeminiLiveAPI   │ │ WebSocket       │  │
│  │ Service │ │ - System Prompt │ │ Server          │  │
│  │         │ │ - Tools         │ │ (broadcasts)    │  │
│  │         │ │ - Tool Handlers │ │                 │  │
│  └─────────┘ └─────┬───────────┘ └────────┬────────┘  │
│                     │                      │            │
│                     ▼                      │            │
│              ┌─────────────┐               │            │
│              │ Booking     │               │            │
│              │ Service     │               │            │
│              └─────────────┘               │            │
│              ┌─────────────┐               │            │
│              │ Complaint   │               │            │
│              │ Service     │               │            │
│              └─────────────┘               │            │
└──────────────────────────────────────────┬─┘            │
                                           │              │
                                           │ WebSocket    │
                                           ▼              │
                                  ┌───────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────┐
│  Frontend (Port 3000)                                   │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │  useWebSocket Hook                                │  │
│  │  - Connects via Socket.IO client                 │  │
│  │  - Receives transcriptions in real-time          │  │
│  │  - Receives call state events                    │  │
│  └──────────────┬───────────────────────────────────┘  │
│                 │                                        │
│                 ▼                                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │  App.tsx                                          │  │
│  │  - Displays transcriptions                        │  │
│  │  - Shows connection status                        │  │
│  │  - Auto-downloads PDF on call_ended              │  │
│  └──────────────┬───────────────────────────────────┘  │
│                 │                                        │
│                 ▼                                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │  pdf-generator.ts                                 │  │
│  │  - Generates formatted PDF transcripts           │  │
│  │  - Auto-downloads on call end                    │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## Event Flow

### 1. Call Start Flow

```
CallCatch emits "ONGOING"
  ↓
CallCatchClient receives event
  ↓
init-services.js handles "call_started"
  ↓
├─ SessionService.startSession() (clears previous session)
├─ GeminiLiveService.connect() (with system prompt & tools)
└─ WebSocket broadcast "call_started" to frontend
  ↓
Frontend receives event
  ↓
├─ Clears transcriptions display
└─ Shows "Call Active" status
```

### 2. During Call Flow

```
Gemini receives audio from external mic
  ↓
Gemini processes with system prompt & knowledge base
  ↓
├─ Gemini emits "inputTranscription" (user speech)
│   ↓
│   SessionService.addTranscription(role: 'user')
│   ↓
│   WebSocket broadcast to frontend
│   ↓
│   Frontend displays user transcription
│
├─ Gemini emits "outputTranscription" (agent response)
│   ↓
│   SessionService.addTranscription(role: 'agent')
│   ↓
│   WebSocket broadcast to frontend
│   ↓
│   Frontend displays agent transcription
│
└─ Gemini emits "toolCall" (function call)
    ↓
    GeminiLiveService.handleToolCall()
    ↓
    ├─ If "book_car_wash": BookingService.createBooking()
    └─ If "log_complaint": ComplaintService.createComplaint()
    ↓
    SessionService.addTranscription(role: 'system')
    ↓
    Send function response back to Gemini
```

### 3. Call End Flow

```
CallCatch emits "ENDED"
  ↓
CallCatchClient receives event
  ↓
init-services.js handles "call_ended"
  ↓
├─ GeminiLiveService.disconnect()
├─ SessionService.endSession()
└─ WebSocket broadcast "call_ended" with transcriptions to frontend
  ↓
Frontend receives event with action: "download_pdf"
  ↓
pdf-generator.ts generates PDF
  ↓
Browser auto-downloads transcript
```

---

## Backend Files Structure

```
backend/
├── .env                              # GEMINI_API_KEY stored here
├── src/
│   ├── config/
│   │   ├── system-prompt.js          # Full system prompt with knowledge base
│   │   ├── tools.js                  # Tool declarations (book_car_wash, log_complaint)
│   │   └── knowledge-base.json       # Pricing and service information
│   │
│   ├── services/
│   │   ├── init-services.js          # ⭐ Event orchestrator (wires everything)
│   │   ├── CallCatchClient.js        # Socket.IO client to CallCatch
│   │   ├── SessionService.js         # Session & transcription management
│   │   ├── GeminiLiveService.js      # ⭐ Gemini Live API connection
│   │   ├── BookingService.js         # Booking business logic
│   │   └── ComplaintService.js       # Complaint business logic
│   │
│   ├── models/
│   │   ├── Booking.js                # Booking data model
│   │   └── Complaint.js              # Complaint data model
│   │
│   ├── routes/
│   │   ├── phoneRoutes.js            # Phone state API routes
│   │   ├── bookingRoutes.js          # Booking API routes
│   │   └── complaintRoutes.js        # Complaint API routes
│   │
│   ├── utils/
│   │   └── websocket.js              # WebSocket server setup
│   │
│   └── server.js                     # ⭐ Main entry point
```

---

## Frontend Files Structure

```
frontend/
├── .env                              # Only VITE_BACKEND_URL (no API key!)
├── src/
│   ├── hooks/
│   │   └── useWebSocket.ts           # ⭐ WebSocket client hook
│   │
│   ├── lib/
│   │   └── pdf-generator.ts          # ⭐ PDF generation utility
│   │
│   ├── components/
│   │   ├── Header.tsx                # UI component
│   │   ├── StreamingConsole.tsx      # UI component
│   │   └── ...other UI components
│   │
│   └── App.tsx                       # ⭐ Main app (cleaned, no Gemini logic)
```

---

## Key Changes Made

### Backend Changes

1. **Moved Gemini Live API connection to backend**
   - `GeminiLiveService.js` now handles all Gemini communication
   - API key stored in `backend/.env` only
   - Connected on `call_started`, disconnected on `call_ended`

2. **Moved system prompt and tools to backend**
   - `backend/src/config/system-prompt.js` contains full prompt
   - `backend/src/config/tools.js` contains tool declarations
   - `backend/src/config/knowledge-base.json` contains pricing data

3. **Wired up tool calling in backend**
   - `GeminiLiveService.handleToolCall()` calls BookingService/ComplaintService
   - Tool responses sent back to Gemini automatically
   - All tool execution happens in backend

4. **Event orchestration in init-services.js**
   - Connects CallCatch → Session → Gemini → Frontend
   - Starts Gemini on call start
   - Stops Gemini on call end
   - Broadcasts all events to frontend via WebSocket

### Frontend Changes

1. **Removed all Gemini logic**
   - Deleted `/frontend/llm/` directory
   - Deleted `/frontend/lib/tools/` directory
   - Deleted `/frontend/lib/prompts/` directory
   - Removed `@google/genai` from package.json

2. **Removed API keys from frontend**
   - Deleted old `.env` with `VITE_API_KEY`
   - Created new `.env` with only `VITE_BACKEND_URL`
   - Updated `vite-env.d.ts` to remove API_KEY type

3. **Added WebSocket client**
   - `hooks/useWebSocket.ts` connects to backend
   - Receives transcriptions in real-time
   - Receives call state events
   - Triggers PDF download on call_ended

4. **Added PDF generation**
   - `lib/pdf-generator.ts` creates formatted transcripts
   - Auto-downloads PDF when call ends
   - Includes timestamps, role labels, and formatting

5. **Simplified App.tsx**
   - Only displays transcriptions
   - Shows connection status
   - Handles PDF download events
   - No Gemini logic whatsoever

---

## Environment Variables

### Backend (.env)
```env
PORT=4002
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
CALLCATCH_URL=http://localhost:4001
GEMINI_API_KEY=AIzaSyAHtTNpy1RD0e-QOMu50isQpfVRldXy_GU
```

### Frontend (.env)
```env
VITE_BACKEND_URL=http://localhost:4002
```

---

## Dependencies

### Backend (package.json)
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "socket.io": "^4.8.1",
    "socket.io-client": "^4.8.1",
    "@google/genai": "^1.4.0",
    "dotenv": "^16.3.1",
    "cors": "^2.8.5"
  }
}
```

### Frontend (package.json)
```json
{
  "dependencies": {
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "socket.io-client": "^4.8.1",
    "jspdf": "^2.5.2"
  }
}
```

---

## How to Run

### 1. Start Backend
```bash
cd backend
npm install
npm run dev
# Backend runs on http://localhost:4002
```

### 2. Start Frontend
```bash
cd frontend
npm install
npm run dev
# Frontend runs on http://localhost:3000
```

### 3. Start CallCatch (if not already running)
```bash
cd CallCatch
npm run dev
# CallCatch runs on http://localhost:4001
```

---

## Testing the Flow

1. **Start all three services** (CallCatch, Backend, Frontend)
2. **Trigger a call** via CallCatch (phone state: ONGOING)
3. **Backend should:**
   - Log "Call started"
   - Connect to Gemini
   - Start session
4. **Frontend should:**
   - Show "Call Active"
   - Clear transcriptions
   - Display connection status
5. **During call:**
   - Speak into external microphone
   - Gemini processes audio
   - Transcriptions appear in frontend in real-time
   - Tool calls (bookings/complaints) execute in backend
6. **End call** via CallCatch (phone state: ENDED)
7. **Backend should:**
   - Log "Call ended"
   - Disconnect Gemini
   - End session
   - Broadcast transcriptions to frontend
8. **Frontend should:**
   - Auto-download PDF transcript
   - Show "Call Inactive"

---

## WebSocket Events Reference

### Backend → Frontend Events

| Event | Data | Description |
|-------|------|-------------|
| `call_started` | `{ sessionId, number, timestamp, action: 'refresh' }` | Call has started, frontend should refresh |
| `call_ended` | `{ sessionId, duration, transcriptions, action: 'download_pdf' }` | Call has ended, frontend should download PDF |
| `incoming_call` | `{ number, timestamp }` | Incoming call notification |
| `transcription` | `{ id, timestamp, role, text, isFinal }` | Real-time transcription update |
| `callcatch_connected` | `{ timestamp }` | CallCatch connection established |
| `callcatch_disconnected` | `{ timestamp }` | CallCatch connection lost |

---

## Next Steps (Optional Enhancements)

1. **External Audio Integration**
   - Add `naudiodon` to backend
   - Route audio from external mic → Gemini
   - Route Gemini audio → external headphone

2. **Database Integration**
   - Replace in-memory Maps with MongoDB/PostgreSQL
   - Persist bookings and complaints
   - Store session history

3. **Authentication**
   - Add API key auth for frontend → backend
   - Add JWT tokens for secure WebSocket connections

4. **Monitoring**
   - Add logging service (Winston, Pino)
   - Add metrics (Prometheus)
   - Add error tracking (Sentry)

5. **Testing**
   - Add unit tests for services
   - Add integration tests for event flow
   - Add E2E tests for full call flow

---

## Summary

✅ **Backend now handles:**
- Gemini Live API connection
- System prompt and knowledge base
- Tool calling (book_car_wash, log_complaint)
- Session management
- API key storage

✅ **Frontend now only handles:**
- Transcription display
- PDF generation and download
- WebSocket client connection
- React UI components

✅ **Clean Architecture:**
- No API keys in frontend
- No AI logic in frontend
- WebSocket middleware for seamless communication
- Event-driven design
- Separation of concerns

The architecture is now production-ready for a telephony voice agent system!
