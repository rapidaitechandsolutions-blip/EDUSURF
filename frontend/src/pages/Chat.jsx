import { useEffect, useRef, useState } from 'react';
import Header from '../components/Header';
import PromptInput from '../components/PromptInput';
import api from '../lib/axios';

function makeSessionId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `chat-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

export default function Chat() {
  const [messages, setMessages] = useState(() => {
    try {
      const raw = localStorage.getItem('chat_history');
      return raw ? JSON.parse(raw) : [{ role: 'system', content: 'You are a helpful assistant for learners and professionals.' }];
    } catch (e) {
      return [{ role: 'system', content: 'You are a helpful assistant for learners and professionals.' }];
    }
  });

  const [sessionId, setSessionId] = useState(null);
  const [loading, setLoading] = useState(false);
  const wsRef = useRef(null);
  const promptRef = useRef(null);

  useEffect(() => {
    promptRef.current?.focus?.();
  }, []);

  // Persist messages to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('chat_history', JSON.stringify(messages));
    } catch (e) {
      console.warn('Failed to save chat history', e);
    }
  }, [messages]);

  // Cleanup websocket on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  const renderSource = (s, idx) => {
    const urlObj = (() => {
      try { return new URL(s.url); } catch (_) { return null; }
    })();
    const domain = urlObj ? urlObj.hostname.replace('www.', '') : '';

    const copyCitation = async () => {
      const citation = `${s.title || s.url} - ${s.url}`;
      try {
        await navigator.clipboard.writeText(citation);
        // small visual feedback could be added
      } catch (e) {
        console.warn('Clipboard write failed', e);
      }
    };

    return (
      <div key={idx} className="flex items-start justify-between gap-2 py-1">
        <div>
          <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-300 hover:underline">
            {s.title || s.url}
          </a>
          {domain && <div className="text-xs text-gray-500">{domain}</div>}
        </div>
        <div className="flex-shrink-0">
          <button onClick={copyCitation} className="btn btn-secondary text-xs px-2 py-1">Copy</button>
        </div>
      </div>
    );
  };

  const openWebSocketForSession = (sid) => {
    if (wsRef.current) {
      try { wsRef.current.close(); } catch (e) {}
      wsRef.current = null;
    }

    // Build ws URL from API base
    const apiBase = api.defaults.baseURL || 'http://localhost:5000/api';
    const baseNoApi = apiBase.replace(/\/api\/?$/i, '');
    const wsProtocol = baseNoApi.startsWith('https') ? 'wss' : 'ws';
    const wsUrl = `${wsProtocol}://${baseNoApi.replace(/^https?:\/\//i, '')}?sessionId=${sid}`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      // console.log('Chat WS connected');
    };

    ws.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data);
        if (data.event === 'chat_token') {
          const token = data.token || '';
          setMessages((prev) => {
            const copy = [...prev];
            // Ensure last message is assistant; if not, push one
            if (!copy.length || copy[copy.length - 1].role !== 'assistant') {
              copy.push({ role: 'assistant', content: token });
            } else {
              copy[copy.length - 1].content += token;
            }
            return copy;
          });
        } else if (data.event === 'chat_end') {
          const sources = data.sources || [];
          if (sources.length) {
            setMessages((prev) => [...prev, { role: 'system', content: 'Sources:', sources }]);
          }
          setLoading(false);
        } else if (data.event === 'chat_error') {
          setMessages((prev) => [...prev, { role: 'assistant', content: 'Generation failed.' }]);
          setLoading(false);
        }
      } catch (e) {
        console.warn('WS parse error', e);
      }
    };

    ws.onclose = () => {
      wsRef.current = null;
    };

    ws.onerror = (err) => {
      console.error('Chat WS error', err);
    };
  };

  const sendMessage = async (text) => {
    if (!text) return;
    const userMsg = { role: 'user', content: text };
    setMessages((m) => [...m, userMsg]);
    setLoading(true);

    // Create a fresh session id for streaming each turn (or reuse existing)
    const sid = sessionId || makeSessionId();
    setSessionId(sid);

    // Open WebSocket to listen for token events for this session
    openWebSocketForSession(sid);

    try {
      // Trigger server to start generation and stream tokens to websocket clients
      await api.post('/chat/stream', { messages: [...messages, userMsg], sessionId: sid });
    } catch (err) {
      console.error('Chat stream error', err);
      setMessages((m) => [...m, { role: 'assistant', content: 'Sorry, streaming failed.' }]);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 flex flex-col">
      <Header title="Assistant" subtitle="Ask questions, get answers with sources" />

      <main className="flex-1 overflow-hidden p-4">
        <div className="max-w-4xl mx-auto h-full flex flex-col">
          <div className="flex-1 overflow-y-auto mb-4" aria-live="polite">
            <div className="space-y-4">
              {messages.map((m, i) => (
                <div key={i} className={`p-3 rounded-lg ${m.role === 'user' ? 'bg-white/5 self-end text-gray-100' : m.role === 'assistant' ? 'bg-white/10 text-gray-100' : 'bg-transparent text-gray-400'}`}>
                  <div className="whitespace-pre-wrap break-words">{m.content}</div>
                  {m.sources && (
                    <div className="mt-2 text-sm text-gray-200">
                      {m.sources.map((s, idx) => renderSource(s, idx))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="sticky bottom-0 bg-gradient-to-t from-gray-900/50 p-3">
            <PromptInput ref={promptRef} onSend={sendMessage} loading={loading} />
          </div>
        </div>
      </main>
    </div>
  );
}
