# Prestine Mobile Car Wash - Backend API

Backend server for Prestine Mobile Car Wash AI Assistant.

## Architecture

This backend handles:
- **Business Logic**: Booking processing, complaint management, pricing validation
- **State Management**: In-memory data storage with cache management
- **Real-time Updates**: WebSocket server for live state synchronization
- **REST API**: HTTP endpoints for frontend communication

## Tech Stack

- **Node.js** with Express.js
- **WebSocket** (ws) for real-time communication
- **CORS** enabled for frontend communication
- **In-memory storage** (can be replaced with database)

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── knowledge-base.js       # Pricing and service data
│   ├── controllers/
│   │   ├── bookingController.js    # Booking HTTP handlers
│   │   ├── complaintController.js  # Complaint HTTP handlers
│   │   └── stateController.js      # State management handlers
│   ├── models/
│   │   ├── Booking.js              # Booking data model
│   │   └── Complaint.js            # Complaint data model
│   ├── routes/
│   │   ├── bookingRoutes.js        # Booking API routes
│   │   ├── complaintRoutes.js      # Complaint API routes
│   │   └── stateRoutes.js          # State API routes
│   ├── services/
│   │   ├── BookingService.js       # Booking business logic
│   │   └── ComplaintService.js     # Complaint business logic
│   ├── utils/
│   │   └── websocket.js            # WebSocket utility
│   └── server.js                   # Main server entry point
├── .env                            # Environment variables
├── .gitignore
└── package.json
```

## Installation

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables in `.env`:
```env
PORT=4001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

## Running the Server

### Development mode (with auto-reload):
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

The server will start on **http://localhost:4001**

## API Endpoints

### Bookings

#### Create Booking
```http
POST /api/bookings
Content-Type: application/json

{
  "customer_name": "John Doe",
  "customer_phone": "0771234567",
  "service_address": "123 Main St, Colombo",
  "preferred_date": "2025-01-15",
  "preferred_time": "10:00 AM",
  "package_type": "Standard",
  "service_name": "Wash + Vacuum",
  "vehicle_type": "carMiniVan",
  "total_price": 2500
}
```

#### Get All Bookings
```http
GET /api/bookings
GET /api/bookings?status=pending
GET /api/bookings?date=2025-01-15
```

#### Get Booking by ID
```http
GET /api/bookings/:id
```

#### Update Booking Status
```http
PATCH /api/bookings/:id/status
Content-Type: application/json

{
  "status": "confirmed"
}
```

#### Delete Booking
```http
DELETE /api/bookings/:id
```

#### Get Booking Statistics
```http
GET /api/bookings/stats
```

### Complaints

#### Create Complaint
```http
POST /api/complaints
Content-Type: application/json

{
  "complaint_details": "The service was delayed",
  "customer_contact": "0771234567"
}
```

#### Get All Complaints
```http
GET /api/complaints
GET /api/complaints?status=open
```

#### Get Complaint by ID
```http
GET /api/complaints/:id
```

#### Get Complaint by Number
```http
GET /api/complaints/number/:number
```

#### Update Complaint Status
```http
PATCH /api/complaints/:id/status
Content-Type: application/json

{
  "status": "resolved"
}
```

#### Get Complaint Statistics
```http
GET /api/complaints/stats
```

### State Management

#### Get Current State
```http
GET /api/state
```

Returns all bookings, complaints, and statistics.

#### Refresh State (Clear Cache)
```http
POST /api/state/refresh
```

Clears all cached data and broadcasts refresh to connected clients.

#### Health Check
```http
GET /api/state/health
GET /health
```

## WebSocket

Connect to **ws://localhost:4001** for real-time updates.

### Events Broadcasted:

- `connection_established` - When client connects
- `booking_created` - When new booking is created
- `booking_updated` - When booking status changes
- `booking_deleted` - When booking is deleted
- `complaint_created` - When new complaint is logged
- `complaint_updated` - When complaint status changes
- `state_refreshed` - When state is refreshed

### Example WebSocket Client:

```javascript
const ws = new WebSocket('ws://localhost:4001');

ws.onopen = () => {
  console.log('Connected to backend');
};

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Received:', data.type, data.data);
};
```

## Data Models

### Booking
```javascript
{
  id: "BK1737467890ABC",
  customer_name: "string",
  customer_phone: "string",
  service_address: "string",
  preferred_date: "string",
  preferred_time: "string",
  package_type: "Standard" | "AutoGlym",
  service_name: "string",
  vehicle_type: "carMiniVan" | "crossover" | "suv" | "van",
  total_price: number,
  status: "pending" | "confirmed" | "completed" | "cancelled",
  created_at: Date,
  updated_at: Date
}
```

### Complaint
```javascript
{
  id: "CP1737467890XYZ",
  complaint_number: "COMP-67890-ABCD",
  complaint_details: "string",
  customer_contact: "string",
  status: "open" | "in_progress" | "resolved" | "closed",
  created_at: Date,
  updated_at: Date
}
```

## Features

### ✅ Booking Management
- Create, read, update, delete bookings
- Price validation against knowledge base
- Booking statistics and filtering
- Real-time broadcast of booking events

### ✅ Complaint Management
- Log customer complaints
- Auto-generate complaint numbers
- Track complaint status
- Complaint statistics

### ✅ State Management
- In-memory storage for fast access
- Cache refresh capability
- Full state export
- Automatic state synchronization

### ✅ Real-time Communication
- WebSocket server for live updates
- Broadcast events to all connected clients
- Connection tracking

### ✅ Validation
- Booking data validation
- Price verification
- Required field checks

## Cache Refresh

The backend uses in-memory storage for speed. To refresh the state:

```bash
curl -X POST http://localhost:4001/api/state/refresh
```

This will:
1. Clear all bookings and complaints
2. Reset statistics
3. Broadcast refresh event to all connected clients

**Note:** In production, replace in-memory storage with a proper database (PostgreSQL, MongoDB, etc.)

## Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description"
}
```

## CORS Configuration

The backend accepts requests from:
- `http://localhost:3000` (default frontend)
- Configurable via `FRONTEND_URL` environment variable

## Development

### Watch mode:
```bash
npm run dev
```

Uses `nodemon` for automatic server restart on file changes.

### Logs:
All operations are logged to console with emojis for easy identification:
- 🚗 Server startup
- ✅ Successful operations
- 📋 Complaint created
- 🔌 WebSocket events
- 📡 Broadcasts
- 🗑️ Deletions
- 🧹 Cache clears

## Production Deployment

1. Set `NODE_ENV=production` in `.env`
2. Use a process manager (PM2, systemd)
3. Replace in-memory storage with database
4. Add authentication/authorization
5. Enable HTTPS
6. Add rate limiting
7. Set up monitoring

## License

Apache-2.0
