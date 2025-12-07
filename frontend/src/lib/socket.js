import api from './axios';

/**
 * WebSocket client for live browser streaming
 */
export class SocketClient {
  constructor(sessionId, onMessage) {
    this.sessionId = sessionId;
    this.onMessage = onMessage;
    this.ws = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 8;
    this.reconnectDelay = 1000; // base delay
    this._reconnectTimer = null;
  }

  /**
   * Helper to derive the WebSocket URL dynamically
   * ensuring it matches the API's host and port.
   */
  getWebSocketUrl() {
    // 1. Explicit environment variable override
    if (import.meta.env.VITE_WS_URL) {
      return import.meta.env.VITE_WS_URL;
    }

    // 2. Derive from Axios API baseURL
    try {
      // Default to localhost:5000 if axios config is missing
      const apiBase = api.defaults.baseURL || 'http://localhost:5000/api';
      
      // Remove the '/api' suffix if it exists to get the root domain
      const rootUrl = apiBase.replace(/\/api\/?$/i, '');
      
      // Replace protocol: http -> ws, https -> wss
      if (rootUrl.startsWith('https')) {
        return rootUrl.replace(/^https/, 'wss');
      } else if (rootUrl.startsWith('http')) {
        return rootUrl.replace(/^http/, 'ws');
      }
    } catch (error) {
      console.warn('Failed to derive WebSocket URL from API config:', error);
    }

    // 3. Fallback default
    return 'ws://localhost:5000';
  }

  connect() {
    // Generate the URL dynamically
    const baseUrl = this.getWebSocketUrl();
    const url = `${baseUrl}?sessionId=${this.sessionId}`;

    try {
      this.ws = new WebSocket(url);

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (this.onMessage) {
            this.onMessage(data);
          }
        } catch (error) {
          console.error('WebSocket message parse error:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.attemptReconnect();
      };
    } catch (error) {
      console.error('WebSocket connection error:', error);
      this.attemptReconnect();
    }
  }

  attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      if (this.onMessage) {
        this.onMessage({
          event: 'error',
          message: 'Connection lost. Please refresh the page.'
        });
      }
      return;
    }

    this.reconnectAttempts++;
    // Exponential backoff with jitter
    const backoff = Math.min(30000, Math.floor(this.reconnectDelay * Math.pow(1.5, this.reconnectAttempts)));
    const jitter = Math.floor(Math.random() * 1000);
    const delay = backoff + jitter;

    if (this._reconnectTimer) clearTimeout(this._reconnectTimer);
    this._reconnectTimer = setTimeout(() => {
      console.log(`Reconnecting... (${this.reconnectAttempts}/${this.maxReconnectAttempts}) after ${delay}ms`);
      this.connect();
    }, delay);
  }

  disconnect() {
    if (this._reconnectTimer) {
      clearTimeout(this._reconnectTimer);
      this._reconnectTimer = null;
    }
    
    if (this.ws) {
      // Prevent reconnection loop when manually closing
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }
  }

  send(data) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }
}