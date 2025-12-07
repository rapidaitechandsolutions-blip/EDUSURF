import express from 'express';
import { chatCompletion } from '../utils/groqClient.js';

const router = express.Router();

// POST /api/chat
// Body: { messages: [{role, content}], sessionId }
// Response: { answer, sources, sessionId }
router.post('/', async (req, res) => {
  try {
    const { messages = [], sessionId } = req.body || {};

    // Use Groq chatCompletion helper to get structured reply + sources
    try {
      const result = await chatCompletion(messages, 0.6);
      // Expecting { answer, sources }
      const answer = result?.answer || result?.reply || '';
      const sources = Array.isArray(result?.sources) ? result.sources : [];
      return res.json({ reply: answer, sources, sessionId: sessionId || `groq-${Date.now()}` });
    } catch (err) {
      console.warn('Groq chatCompletion failed, falling back to simple reply:', err?.message || err);
      // Fallback: simple echo-style reply
      const lastUser = [...messages].reverse().find((m) => m.role === 'user');
      const userText = lastUser?.content || '';
      
      // UPDATED FALLBACK: Simple paragraph, no bullets
      const reply = userText
        ? `I am currently unable to process your request regarding "${userText}" due to a temporary connection issue. Please try asking again in a moment.`
        : 'Hello! I am ready to help you with research, coding, or learning topics in a natural, conversational way.';
        
      return res.json({ reply, sources: [], sessionId: sessionId || `mock-${Date.now()}` });
    }
  } catch (err) {
    console.error('Chat route error', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/chat/stream -> triggers server-side generation and broadcasts tokens via WebSocket
router.post('/stream', async (req, res) => {
  try {
    const { messages = [], sessionId: providedSessionId } = req.body || {};
    const sessionId = providedSessionId || `chat-${Date.now()}`;

    // Kick off generation asynchronously so we can return immediately
    (async () => {
      try {
        const result = await chatCompletion(messages, 0.6);
        const answer = result?.answer || result?.reply || '';
        const sources = Array.isArray(result?.sources) ? result.sources : [];

        // Broadcast tokens in small chunks to any websocket clients subscribed to sessionId
        const wss = req.app.get('wss');
        if (!wss) {
          console.warn('WebSocket server not available; skipping broadcast');
          return;
        }

        const chunkSize = 30; // characters per token event
        for (let i = 0; i < answer.length; i += chunkSize) {
          const token = answer.slice(i, i + chunkSize);
          wss.broadcast({ event: 'chat_token', token, sessionId }, sessionId);
          // Small delay to simulate streaming cadence
          await new Promise((r) => setTimeout(r, 25));
        }

        // Send final event with sources
        wss.broadcast({ event: 'chat_end', sources: sources || [], sessionId }, sessionId);
      } catch (err) {
        console.error('Error during chat stream generation:', err?.message || err);
        const wss = req.app.get('wss');
        if (wss) wss.broadcast({ event: 'chat_error', message: 'Generation failed', sessionId }, sessionId);
      }
    })();

    // Immediately return session id to client
    return res.json({ sessionId });
  } catch (err) {
    console.error('Chat stream route error', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;