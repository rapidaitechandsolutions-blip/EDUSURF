import { WebSocketServer } from 'ws';

/**
 * Setup WebSocket server for live browser streaming
 */
export function setupWebSocket(wss) {
  wss.on('connection', (ws, req) => {
    console.log('WebSocket client connected');

    // Extract session ID from query params
    const url = new URL(req.url, `http://${req.headers.host}`);
    const sessionId = url.searchParams.get('sessionId');
    
    if (sessionId) {
      ws.sessionId = sessionId;
      console.log(`Client subscribed to session: ${sessionId}`);
    }

    // Setup heartbeat/ping to keep connection alive
    ws.isAlive = true;
    ws.on('pong', () => {
      ws.isAlive = true;
    });

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message);
        
        // Handle ping/pong for keepalive
        if (data.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong' }));
        }
      } catch (error) {
        console.error('WebSocket message error:', error.message);
      }
    });

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error.message);
    });

    // Send welcome message
    ws.send(JSON.stringify({
      event: 'connected',
      message: 'WebSocket connected',
      sessionId: ws.sessionId || null
    }));
  });

  // Heartbeat interval to detect stale connections
  const heartbeatInterval = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (ws.isAlive === false) {
        return ws.terminate();
      }
      ws.isAlive = false;
      ws.ping();
    });
  }, 30000); // 30 second heartbeat

  wss.on('close', () => {
    clearInterval(heartbeatInterval);
  });

  // Broadcast helper with error handling
  wss.broadcast = function(data, sessionId = null) {
    const message = JSON.stringify(data);
    this.clients.forEach((client) => {
      if (client.readyState === 1) { // WebSocket.OPEN
        if (!sessionId || client.sessionId === sessionId) {
          try {
            client.send(message);
          } catch (error) {
            console.error('Broadcast error:', error.message);
            // Remove dead client
            client.terminate?.();
          }
        }
      }
    });
  };
}

