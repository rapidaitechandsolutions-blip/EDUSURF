import { WebSocketServer } from 'ws';

/**
 * Broadcast browser events to WebSocket clients
 */
export class BrowserStreamer {
  constructor(wss, sessionId) {
    this.wss = wss;
    this.sessionId = sessionId;
    this.frameInterval = null;
  }

  /**
   * Send frame to all clients for this session
   */
  sendFrame(base64Image) {
    this.broadcast({
      event: 'frame',
      sessionId: this.sessionId,
      data: base64Image,
      timestamp: Date.now()
    });
  }

  /**
   * Send log message
   */
  log(message, metadata = {}) {
    this.broadcast({
      event: 'log',
      sessionId: this.sessionId,
      message,
      metadata,
      timestamp: Date.now()
    });
  }

  /**
   * Send action event
   */
  action(action, details = {}) {
    this.broadcast({
      event: 'action',
      sessionId: this.sessionId,
      action,
      details,
      timestamp: Date.now()
    });
  }

  /**
   * Send completion event
   */
  complete(data = {}) {
    this.broadcast({
      event: 'complete',
      sessionId: this.sessionId,
      data,
      timestamp: Date.now()
    });
  }

  /**
   * Send error event
   */
  error(message, error = null) {
    this.broadcast({
      event: 'error',
      sessionId: this.sessionId,
      message,
      error: error?.message || null,
      timestamp: Date.now()
    });
  }

  /**
   * Broadcast to all connected clients for this session
   */
  broadcast(data) {
    if (!this.wss) return;

    const message = JSON.stringify(data);
    this.wss.clients.forEach((client) => {
      if (client.readyState === 1) { // WebSocket.OPEN
        // Check if client is subscribed to this session
        if (client.sessionId === this.sessionId || !client.sessionId) {
          try {
            client.send(message);
          } catch (error) {
            console.error('Error sending WebSocket message:', error);
          }
        }
      }
    });
  }

  /**
   * Start frame streaming with error resilience
   */
  startFrameStream(page, fps = 2) {
    if (!page) return;

    // Lower default fps to reduce screenshot pressure on heavy pages
    const interval = 1000 / Math.max(1, fps);
    let consecutiveErrors = 0;
    const maxConsecutiveErrors = 8; // allow more retries before stopping

    this.frameInterval = setInterval(async () => {
      try {
        // Check if page is still valid before attempting screenshot
        if (!page || page.isClosed?.() || !page.browser?.()?.isConnected?.()) {
          consecutiveErrors++;
          if (consecutiveErrors >= maxConsecutiveErrors) {
            this.stopFrameStream();
            this.log('Page closed or browser disconnected. Frame stream stopped.');
          }
          return;
        }
        // Use JPEG with reduced quality to lower memory/CPU and payload size
        const screenshot = await Promise.race([
          page.screenshot({
            encoding: 'base64',
            fullPage: false,
            type: 'jpeg',
            quality: 60
          }),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Screenshot timeout')), 10000)
          )
        ]);
        
        this.sendFrame(screenshot);
        consecutiveErrors = 0; // Reset on success
      } catch (error) {
        consecutiveErrors++;
        // Log first few and then periodically to avoid spamming logs
        if (consecutiveErrors <= 3 || consecutiveErrors % 5 === 0) {
          console.warn(`Frame capture warning (${consecutiveErrors}/${maxConsecutiveErrors}):`, error.message);
        }

        // Stop streaming after too many consecutive errors
        if (consecutiveErrors >= maxConsecutiveErrors) {
          this.stopFrameStream();
          console.error('Frame capture failed too many times. Stopping stream.');
        }
      }
    }, interval);
  }

  /**
   * Stop frame streaming
   */
  stopFrameStream() {
    if (this.frameInterval) {
      clearInterval(this.frameInterval);
      this.frameInterval = null;
    }
  }
}

