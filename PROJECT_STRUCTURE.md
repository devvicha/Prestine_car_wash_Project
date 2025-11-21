# Project Structure

## Directory Organization

```
Prestine_car_wash_Project/
├── frontend/                    # Frontend React Application (Port 3000)
│   ├── App.tsx                 # Main React component
│   ├── index.tsx               # React DOM entry point
│   ├── index.html              # HTML template
│   ├── index.css               # Global styles
│   ├── vite.config.ts          # Vite configuration
│   ├── tsconfig.json           # TypeScript configuration
│   ├── package.json            # Frontend dependencies
│   ├── .env                    # Frontend environment variables
│   │
│   ├── components/             # React UI components
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   ├── AutoStreamingRunner.tsx
│   │   └── demo/
│   │       ├── streaming-console/
│   │       ├── ErrorScreen.tsx
│   │       └── welcome-screen/
│   │
│   ├── lib/                    # Utilities and business logic
│   │   ├── api/
│   │   │   └── backend-api.ts  # Backend HTTP client
│   │   ├── tools/
│   │   │   └── customer-support.ts
│   │   ├── prompts/
│   │   │   ├── system-prompt.ts
│   │   │   └── knowledge-base.json
│   │   ├── constants.ts
│   │   ├── utils.ts
│   │   └── state.ts
│   │
│   ├── llm/                    # Gemini Live API integration
│   │   ├── contexts/
│   │   │   └── LiveAPIContext.tsx
│   │   ├── hooks/
│   │   │   └── useLiveAPI.ts
│   │   └── lib/
│   │       ├── GenAILiveClient.ts
│   │       └── state.ts
│   │
│   ├── stt/                    # Speech-to-Text (Audio Input)
│   │   └── lib/
│   │       ├── AudioRecorder.ts
│   │       └── worklets/
│   │
│   ├── tts/                    # Text-to-Speech (Audio Output)
│   │   └── lib/
│   │       └── AudioStreamer.ts
│   │
│   ├── public/                 # Static assets
│   │   └── images/
│   │
│   └── node_modules/           # Frontend dependencies
│
├── backend/                     # Backend Node.js Server (Port 4002)
│   ├── src/
│   │   ├── server.js           # Main Express server
│   │   │
│   │   ├── services/           # Business logic services
│   │   │   ├── CallCatchClient.js      # Socket.IO client for phone state
│   │   │   ├── SessionService.js       # Session management
│   │   │   ├── GeminiLiveService.js    # Gemini API integration
│   │   │   ├── BookingService.js       # Booking logic
│   │   │   ├── ComplaintService.js     # Complaint logic
│   │   │   ├── PhoneStateService.js    # Phone state tracking
│   │   │   └── init-services.js        # Service initialization
│   │   │
│   │   ├── controllers/        # HTTP request handlers
│   │   │   ├── bookingController.js
│   │   │   ├── complaintController.js
│   │   │   ├── phoneStateController.js
│   │   │   └── stateController.js
│   │   │
│   │   ├── routes/             # API routing
│   │   │   ├── bookingRoutes.js
│   │   │   ├── complaintRoutes.js
│   │   │   ├── phoneRoutes.js
│   │   │   └── stateRoutes.js
│   │   │
│   │   ├── models/             # Data models
│   │   │   ├── Booking.js
│   │   │   └── Complaint.js
│   │   │
│   │   ├── config/             # Configuration
│   │   │   └── knowledge-base.js
│   │   │
│   │   └── utils/              # Utilities
│   │       └── websocket.js    # WebSocket broadcaster
│   │
│   ├── package.json            # Backend dependencies
│   ├── .env                    # Backend environment variables
│   ├── .gitignore
│   ├── README.md               # Backend documentation
│   └── node_modules/           # Backend dependencies
│
├── CallCatch/                   # Phone State Detection System
│   ├── Backend/                # CallCatch backend (Port 4001)
│   ├── frontend/               # CallCatch UI (Port 3002)
│   └── platform-tools/         # ADB tools
│
├── Documentation Files
├── ARCHITECTURE.md             # System architecture documentation
├── TELEPHONY_ARCHITECTURE.md   # Telephony-specific architecture
├── QUICKSTART.md               # Quick start guide
├── TELEPHONY_QUICKSTART.md     # Telephony quick start
├── README.md                   # Main project README
├── SUMMARY.md                  # Implementation summary
└── PROJECT_STRUCTURE.md        # This file
│
├── Root Configuration
├── package.json                # Root-level convenience scripts
├── .gitignore                  # Git ignore rules
└── LICENSE.md                  # Apache 2.0 license
```

## Port Allocation

| Service | Port | Purpose |
|---------|------|---------|
| **Frontend (Vite)** | 3000 | React UI - Transcription display |
| **CallCatch Backend** | 4001 | Phone state detection (ADB logcat) |
| **Voice Agent Backend** | 4002 | Main backend API + WebSocket |
| **CallCatch Frontend** | 3002 | CallCatch UI (optional) |

## Key Directories Explained

### `/frontend` - React Application

**Purpose**: User interface for displaying real-time transcriptions

**Key Features**:
- Real-time transcription display (user + agent speech)
- WebSocket connection to backend (port 4002)
- PDF download trigger on call end
- Auto-refresh on call start

**Tech Stack**: React 19, TypeScript, Vite, Zustand, Gemini SDK

### `/backend` - Node.js Backend

**Purpose**: Business logic, API server, session management

**Key Features**:
- Socket.IO client connects to CallCatch (port 4001)
- Session management (clears on new call)
- WebSocket server broadcasts to frontend
- REST API for bookings/complaints/state
- Gemini Live API integration (future)
- External audio handling (future)

**Tech Stack**: Express.js, Socket.IO, WebSocket, Node.js

### `/CallCatch` - Phone State Detection

**Purpose**: Monitors Android phone via ADB, detects call states

**States Detected**:
- `INCOMING` - Phone is ringing
- `ONGOING` - Call answered and active
- `ENDED` - Call hung up

**Communication**: Broadcasts events via Socket.IO on port 4001

## Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│  1. CallCatch Backend (Port 4001)                               │
│     - Monitors phone via ADB                                    │
│     - Detects: INCOMING → ONGOING → ENDED                       │
│     - Broadcasts Socket.IO events                               │
└────────────────────┬────────────────────────────────────────────┘
                     │ Socket.IO: 'call-event'
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│  2. Voice Agent Backend (Port 4002)                             │
│     - Receives call events via Socket.IO client                 │
│     - On ONGOING: Start new session, clear cache                │
│     - On ENDED: End session, prepare PDF data                   │
│     - Broadcasts to frontend via WebSocket                      │
└────────────────────┬────────────────────────────────────────────┘
                     │ WebSocket: transcriptions + actions
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│  3. Frontend (Port 3000)                                        │
│     - Displays real-time transcriptions                         │
│     - On call_started: Refresh page                             │
│     - On transcription: Update UI                               │
│     - On call_ended: Download PDF                               │
└─────────────────────────────────────────────────────────────────┘
```

## Environment Variables

### Frontend (`.env`)
```env
VITE_API_KEY=your_gemini_api_key_here
VITE_BACKEND_URL=http://localhost:4002
```

### Backend (`.env`)
```env
PORT=4002
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
CALLCATCH_URL=http://localhost:4001
GEMINI_API_KEY=your_gemini_api_key_here
```

## Running the Project

### Option 1: Run from root (using convenience scripts)
```bash
# Install all dependencies
npm run install:all

# Start frontend (Port 3000)
npm run dev:frontend

# Start backend (Port 4002)
npm run dev:backend
```

### Option 2: Run from individual directories
```bash
# Frontend
cd frontend
npm install
npm run dev

# Backend
cd backend
npm install
npm run dev
```

### Complete startup sequence:
```bash
# Terminal 1 - CallCatch
cd CallCatch/Backend
node server.js

# Terminal 2 - Voice Agent Backend
cd backend
npm run dev

# Terminal 3 - Frontend
cd frontend
npm run dev
```

## Dependencies

### Frontend Dependencies
- `react` & `react-dom` - UI framework
- `@google/genai` - Gemini SDK
- `zustand` - State management
- `vite` - Build tool
- `typescript` - Type safety
- `classnames` - CSS utility
- `eventemitter3` - Event bus
- `jspdf` - PDF generation

### Backend Dependencies
- `express` - Web framework
- `socket.io-client` - CallCatch client
- `ws` - WebSocket server
- `cors` - CORS middleware
- `dotenv` - Environment variables
- `node-cache` - In-memory caching
- `nodemon` - Auto-reload (dev)

## Development Workflow

1. **Start CallCatch**: Monitors phone for incoming calls
2. **Start Backend**: Connects to CallCatch, initializes services
3. **Start Frontend**: Connects to backend, displays UI
4. **Make a call**: CallCatch detects → Backend processes → Frontend updates
5. **End call**: Backend triggers PDF → Frontend downloads

## File Naming Conventions

### Frontend
- React components: `PascalCase.tsx`
- Utilities: `camelCase.ts`
- Styles: `kebab-case.css`
- Configuration: `kebab-case.ts`

### Backend
- Services: `PascalCase.js`
- Controllers: `camelCase.js`
- Routes: `camelCaseRoutes.js`
- Models: `PascalCase.js`

## Adding New Features

### Add a new API endpoint:
1. Create controller in `/backend/src/controllers/`
2. Create route in `/backend/src/routes/`
3. Register route in `/backend/src/server.js`
4. Add frontend client method in `/frontend/lib/api/backend-api.ts`

### Add a new frontend component:
1. Create component in `/frontend/components/`
2. Import in parent component or `App.tsx`
3. Add any new state to Zustand stores in `/frontend/lib/state.ts`

### Add a new service:
1. Create service in `/backend/src/services/`
2. Wire up events in `/backend/src/services/init-services.js`
3. Broadcast to frontend via WebSocket if needed

## Git Workflow

```bash
# Frontend changes
cd frontend
git add .
git commit -m "feat: add new transcription feature"

# Backend changes
cd backend
git add .
git commit -m "feat: add new API endpoint"

# Documentation changes
git add *.md
git commit -m "docs: update project structure"
```

## Troubleshooting

### Frontend can't connect to backend
- Check backend is running on port 4002
- Verify `VITE_BACKEND_URL` in frontend `.env`
- Check browser console for WebSocket errors

### Backend can't connect to CallCatch
- Check CallCatch is running on port 4001
- Verify `CALLCATCH_URL` in backend `.env`
- Check backend logs for Socket.IO connection errors

### Port conflicts
- Change `PORT` in backend `.env`
- Change `server.port` in frontend `vite.config.ts`
- Update corresponding URLs in both `.env` files

## Production Deployment

### Frontend
```bash
cd frontend
npm run build
# Deploy dist/ folder to Vercel/Netlify/etc
```

### Backend
```bash
cd backend
npm start
# Deploy to Railway/Heroku/AWS/etc
# Use PM2 for process management
```

---

**Last Updated**: 2025-11-21
**Structure Version**: 2.0 (Separated frontend/backend)
