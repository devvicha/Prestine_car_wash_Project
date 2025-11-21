# Prestine Mobile Car Wash - System Architecture

## Overview

This is a **full-stack AI-powered voice assistant** for mobile car wash booking. The system is divided into **Frontend** (React + Gemini Live API) and **Backend** (Express.js REST API + WebSocket).

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER                                    │
│                     (Voice/Speech)                              │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND (Port 3000)                         │
│                   React + TypeScript + Vite                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Audio Input (STT)                                       │ │
│  │  - AudioRecorder captures microphone                     │ │
│  │  - PCM16 encoding at 16kHz                               │ │
│  │  - Real-time streaming to Gemini                         │ │
│  └──────────────────────────────────────────────────────────┘ │
│                           │                                     │
│                           ▼                                     │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Gemini Live API Connection                              │ │
│  │  - WebSocket to Google Gemini 2.5 Flash                  │ │
│  │  - Native audio processing                               │ │
│  │  - Function calling (tool use)                           │ │
│  │  - Input/Output transcription                            │ │
│  └──────────────────────────────────────────────────────────┘ │
│                           │                                     │
│              ┌────────────┴────────────┐                        │
│              ▼                         ▼                        │
│  ┌─────────────────────┐   ┌─────────────────────┐            │
│  │  Audio Output (TTS) │   │  Tool Call Handler  │            │
│  │  - AudioStreamer    │   │  - book_car_wash    │            │
│  │  - PCM16 playback   │   │  - log_complaint    │            │
│  │  - 24kHz output     │   │  - Calls Backend    │            │
│  └─────────────────────┘   └──────────┬──────────┘            │
│                                        │                        │
│  ┌──────────────────────────────────┐ │                        │
│  │  UI Components                   │ │                        │
│  │  - StreamingConsole (Transcripts)│ │                        │
│  │  - Header, Sidebar, Settings     │ │                        │
│  └──────────────────────────────────┘ │                        │
│                                        │                        │
└────────────────────────────────────────┼────────────────────────┘
                                         │
                       HTTP POST + WebSocket
                                         │
                                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND (Port 4001)                          │
│                 Express.js + WebSocket + Node.js                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  REST API Endpoints                                      │ │
│  │  - POST /api/bookings       (Create booking)            │ │
│  │  - GET  /api/bookings       (List bookings)             │ │
│  │  - POST /api/complaints     (Log complaint)             │ │
│  │  - GET  /api/state          (Get full state)            │ │
│  │  - POST /api/state/refresh  (Clear cache)               │ │
│  └──────────────────────────────────────────────────────────┘ │
│                           │                                     │
│                           ▼                                     │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Business Logic Services                                 │ │
│  │  - BookingService (validation, CRUD)                     │ │
│  │  - ComplaintService (logging, tracking)                  │ │
│  │  - Knowledge Base (pricing, packages)                    │ │
│  └──────────────────────────────────────────────────────────┘ │
│                           │                                     │
│                           ▼                                     │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Data Storage (In-Memory)                                │ │
│  │  - Map<bookingId, Booking>                               │ │
│  │  - Map<complaintId, Complaint>                           │ │
│  │  - Fast access, cache-based                              │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  WebSocket Server                                        │ │
│  │  - Real-time event broadcasting                          │ │
│  │  - booking_created, complaint_created                    │ │
│  │  - state_refreshed notifications                         │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. User Makes a Booking (Happy Path)

```
1. User speaks: "මට හෙට උදේ 10 ට car wash එකක් ඕන"
   ↓
2. Frontend AudioRecorder captures audio
   ↓
3. Audio streamed to Gemini Live API (PCM16, base64)
   ↓
4. Gemini processes speech → text transcription
   ↓
5. Gemini AI responds with voice + determines booking intent
   ↓
6. AI collects: name, phone, address, date, time, service, vehicle type
   ↓
7. AI calculates price from knowledge base
   ↓
8. Gemini triggers function call: book_car_wash(...)
   ↓
9. Frontend onToolCall handler receives function call
   ↓
10. Frontend calls: POST http://localhost:4001/api/bookings
    Body: { customer_name, phone, address, date, time, package, service, vehicle, price }
   ↓
11. Backend BookingService validates data
   ↓
12. Backend creates Booking model with unique ID
   ↓
13. Backend stores in Map (in-memory cache)
   ↓
14. Backend broadcasts WebSocket event: booking_created
   ↓
15. Backend returns: { success: true, booking_id: "BK123..." }
   ↓
16. Frontend logs: "Booking confirmed! ID: BK123..."
   ↓
17. Frontend sends tool response back to Gemini
   ↓
18. Gemini speaks: "ඔබගේ booking confirm වුණා. Booking ID: BK123..."
   ↓
19. User hears confirmation via AudioStreamer
```

### 2. State Refresh Flow

```
1. Backend state changes (port 4001 restarts or cache needs refresh)
   ↓
2. Admin/Frontend calls: POST /api/state/refresh
   ↓
3. Backend clears all Maps (bookings, complaints)
   ↓
4. Backend broadcasts WebSocket: { type: 'state_refreshed' }
   ↓
5. All connected frontend clients receive notification
   ↓
6. Frontend can re-fetch state: GET /api/state
   ↓
7. Fresh state displayed
```

## Component Responsibilities

### Frontend Components

| Component | Responsibility | Location |
|-----------|---------------|----------|
| **App.tsx** | Root component, API key validation | `/App.tsx` |
| **AutoStreamingRunner** | Auto-connects Gemini, streams audio | `/components/AutoStreamingRunner.tsx` |
| **StreamingConsole** | Displays transcriptions (user + agent) | `/components/demo/streaming-console/` |
| **AudioRecorder** | Captures mic audio, PCM16 encoding | `/stt/lib/AudioRecorder.ts` |
| **AudioStreamer** | Plays TTS audio from Gemini | `/tts/lib/AudioStreamer.ts` |
| **useLiveAPI** | Gemini connection hook, tool handler | `/llm/hooks/useLiveAPI.ts` |
| **backend-api.ts** | HTTP client for backend calls | `/lib/api/backend-api.ts` |
| **useLogStore** | Conversation history (Zustand) | `/llm/lib/state.ts` |
| **useSettings** | Model, voice, prompt settings | `/llm/lib/state.ts` |

### Backend Components

| Component | Responsibility | Location |
|-----------|---------------|----------|
| **server.js** | Express app, WebSocket initialization | `/backend/src/server.js` |
| **bookingRoutes** | Booking API routing | `/backend/src/routes/bookingRoutes.js` |
| **bookingController** | HTTP request handlers | `/backend/src/controllers/bookingController.js` |
| **BookingService** | Business logic, validation | `/backend/src/services/BookingService.js` |
| **Booking model** | Data structure, ID generation | `/backend/src/models/Booking.js` |
| **knowledge-base.js** | Pricing data, validation helpers | `/backend/src/config/knowledge-base.js` |
| **websocket.js** | WebSocket broadcast utilities | `/backend/src/utils/websocket.js` |

## Technology Decisions

### Why Frontend/Backend Separation?

**Before:** All logic in frontend, hardcoded `{result: 'ok'}` responses

**After:**
- ✅ **Backend owns business logic** - Pricing validation, booking storage
- ✅ **State management on port 4001** - Can restart backend without losing state
- ✅ **Cache refresh capability** - Clear and reload state independently
- ✅ **Real-time updates** - WebSocket broadcasts changes to all clients
- ✅ **Scalability** - Can add database, authentication, multiple frontends
- ✅ **Separation of concerns** - Frontend = UI/Voice, Backend = Data/Logic

### Why In-Memory Storage?

**Pros:**
- Extremely fast (no disk I/O)
- Simple to implement (no database setup)
- Perfect for demos and development
- Easy to clear and refresh

**Cons:**
- Data lost on server restart
- Not suitable for production
- No persistence

**Production Alternative:** Replace Maps with PostgreSQL/MongoDB in `BookingService`

### Why WebSocket?

**Use Case:** Real-time notifications
- When one user creates a booking, others see it immediately
- State refresh broadcasts to all connected clients
- Low latency for live updates

**Alternative:** Use polling (GET /api/bookings every 5s) - but WebSocket is more efficient

## API Communication Patterns

### 1. REST API (HTTP)

**Used for:** CRUD operations, state queries

```typescript
// Frontend
import { createBooking } from '@/lib/api/backend-api';
const response = await createBooking(data);
```

**Benefits:**
- Standard HTTP methods (GET, POST, PATCH, DELETE)
- Stateless
- Easy to test with curl/Postman
- Works with any HTTP client

### 2. WebSocket

**Used for:** Real-time event broadcasting

```typescript
// Frontend
const ws = createBackendWebSocket((data) => {
  if (data.type === 'booking_created') {
    console.log('New booking:', data.data);
  }
});
```

**Benefits:**
- Bidirectional communication
- Server can push updates
- Low latency
- Persistent connection

### 3. Gemini Live API (WebSocket)

**Used for:** Voice AI communication

```typescript
// Frontend
client.connect(config);
client.sendRealtimeInput({ mimeType: 'audio/pcm', data: base64 });
```

**Benefits:**
- Native audio processing
- Real-time transcription
- Function calling (tool use)
- Streaming responses

## State Management

### Frontend State (Zustand)

```typescript
useSettings   // System prompt, model, voice
useTools      // Function declarations
useUI         // Sidebar visibility
useLogStore   // Conversation history (transcripts)
```

**Persisted:** No (resets on page refresh)

**Scope:** Client-side UI state only

### Backend State (In-Memory Maps)

```javascript
Map<bookingId, Booking>     // All bookings
Map<complaintId, Complaint> // All complaints
```

**Persisted:** No (resets on server restart)

**Scope:** Shared across all clients

**Refresh Mechanism:** `POST /api/state/refresh` clears Maps

## Environment Variables

### Frontend (.env)

```env
VITE_API_KEY=<Google Gemini API Key>
VITE_BACKEND_URL=http://localhost:4001
```

### Backend (.env)

```env
PORT=4001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

## Port Allocation

- **Frontend (Vite):** `3000`
- **Backend (Express):** `4001`
- **Gemini Live API:** `wss://generativelanguage.googleapis.com`

## Security Considerations

### Current Setup (Development)

❌ **API key in frontend** - Exposed in client bundle
❌ **No authentication** - Anyone can call backend
❌ **No rate limiting** - Vulnerable to abuse
❌ **CORS wide open** - Any origin can connect
❌ **No HTTPS** - Data in plaintext

### Production Recommendations

✅ **Move API key to backend** - Proxy Gemini calls through backend
✅ **Add auth middleware** - JWT tokens, session cookies
✅ **Rate limiting** - Express-rate-limit
✅ **Whitelist CORS origins** - Specific domains only
✅ **HTTPS/WSS** - SSL certificates
✅ **Input validation** - Joi, Zod schemas
✅ **SQL injection prevention** - Parameterized queries (if using SQL)

## Deployment Strategy

### Development

```bash
# Terminal 1 - Backend
cd backend
npm run dev   # Runs on port 4001

# Terminal 2 - Frontend
npm run dev   # Runs on port 3000
```

### Production

**Frontend:**
- Build: `npm run build` → `dist/` folder
- Deploy to: Vercel, Netlify, Cloudflare Pages
- Serve static files via CDN

**Backend:**
- Deploy to: DigitalOcean, AWS EC2, Heroku, Railway
- Use PM2 or systemd for process management
- Add database (PostgreSQL on AWS RDS, MongoDB Atlas)
- Set up reverse proxy (Nginx)

## Monitoring & Logging

### Frontend

- Console logs for debugging
- Conversation history in `useLogStore`
- Error boundaries for crash handling

### Backend

- Emoji-based console logging:
  - 🚗 Server events
  - ✅ Successful operations
  - ❌ Errors
  - 📋 Complaints
  - 🔌 WebSocket events
  - 📡 Broadcasts

**Production:** Add structured logging (Winston, Pino)

## Testing Strategy

### Unit Tests
- Backend services (BookingService, ComplaintService)
- Validation functions (validateBooking)
- Model methods (Booking.generateId)

### Integration Tests
- API endpoints (POST /api/bookings)
- WebSocket events
- Tool call handler

### E2E Tests
- Full booking flow (voice → booking → confirmation)
- Complaint logging
- State refresh

**Tools:** Jest, Supertest, Vitest, Playwright

## Future Enhancements

### Backend
- [ ] Database integration (PostgreSQL)
- [ ] Authentication & authorization
- [ ] SMS notifications (Twilio)
- [ ] Email confirmations
- [ ] Payment gateway integration
- [ ] Admin dashboard API
- [ ] Booking scheduling logic
- [ ] Calendar integration (Google Calendar)

### Frontend
- [ ] Admin panel for viewing bookings
- [ ] Customer portal (login)
- [ ] Booking history
- [ ] Payment UI
- [ ] Map integration for address selection
- [ ] Push notifications
- [ ] Multi-language UI (Sinhala, English, Tamil)

### DevOps
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] Docker containers
- [ ] Kubernetes deployment
- [ ] Monitoring (Prometheus, Grafana)
- [ ] Error tracking (Sentry)
- [ ] Load testing (k6)

## Contributing

When adding features:
1. **Backend first** - Add business logic, endpoints, models
2. **Frontend second** - Call backend APIs, update UI
3. **Test both** - Unit tests for services, E2E for flow
4. **Document** - Update this file and README

## License

Apache-2.0
