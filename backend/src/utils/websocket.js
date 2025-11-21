/**
 * Socket.IO Utility for Real-time Communication
 */

let io = null;
let connectedClients = new Map(); // Map of socket.id -> socket

export function initializeSocketIO(ioServer) {
  io = ioServer;

  io.on('connection', (socket) => {
    const clientId = socket.id;

    console.log(`🔌 Socket.IO client connected: ${clientId}`);
    connectedClients.set(clientId, socket);

    // Send welcome message
    socket.emit('connection_established', {
      clientId,
      message: 'Connected to Prestine CarWash Backend',
      timestamp: new Date()
    });

    // Handle incoming messages from client
    socket.on('message', (data) => {
      console.log(`📨 Received from ${clientId}:`, data);

      // Echo back or handle specific message types
      switch (data.type) {
        case 'ping':
          socket.emit('pong', { timestamp: new Date() });
          break;

        case 'transcription':
          // Broadcast transcription to all other clients
          socket.broadcast.emit('transcription', data.data);
          break;

        default:
          console.log(`Unknown message type: ${data.type}`);
      }
    });

    // Handle client disconnect
    socket.on('disconnect', () => {
      console.log(`🔌 Socket.IO client disconnected: ${clientId}`);
      connectedClients.delete(clientId);
    });

    // Handle errors
    socket.on('error', (error) => {
      console.error(`Socket.IO error for ${clientId}:`, error);
      connectedClients.delete(clientId);
    });
  });

  console.log('✅ Socket.IO server initialized');
}

/**
 * Broadcast message to all connected clients
 */
export function broadcastToClients(message) {
  if (!io) {
    console.warn('⚠️ Socket.IO not initialized, cannot broadcast');
    return;
  }

  // Emit to all connected clients
  io.emit(message.type, message.data);

  const clientCount = connectedClients.size;
  if (clientCount > 0) {
    console.log(`📡 Broadcasted to ${clientCount} clients: ${message.type}`);
  }
}

/**
 * Broadcast to all clients except sender
 */
export function broadcastToOthers(senderId, message) {
  if (!io) {
    console.warn('⚠️ Socket.IO not initialized, cannot broadcast');
    return;
  }

  const sender = connectedClients.get(senderId);
  if (sender) {
    sender.broadcast.emit(message.type, message.data);
    console.log(`📡 Broadcasted to other clients: ${message.type}`);
  }
}

/**
 * Get connected clients count
 */
export function getConnectedClientsCount() {
  return connectedClients.size;
}

/**
 * Get Socket.IO instance (for external use)
 */
export function getIO() {
  return io;
}
