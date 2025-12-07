import { useEffect, useRef, useState } from 'react';
import { subscribeToSession } from '../store/socketStore';

export default function LiveBrowserFeed({ sessionId, onLog, onComplete }) {
  const [currentFrame, setCurrentFrame] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastAction, setLastAction] = useState(null);
  const socketRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    if (!sessionId) return;
    // Subscribe to centralized socket for this session
    const unsub = subscribeToSession(sessionId, (data) => {
      switch (data.event) {
        case 'connected':
          setIsConnected(true);
          break;
        case 'frame':
          // frame data may be large; use JPEG prefix detection
          setCurrentFrame(data.data ? `data:image/jpeg;base64,${data.data}` : null);
          break;
        case 'log':
          if (onLog) onLog(data.message, data.metadata);
          break;
        case 'action':
          setLastAction({ action: data.action, details: data.details, timestamp: Date.now() });
          if (onLog) onLog(`Action: ${data.action}`, data.details);
          break;
        case 'complete':
          setIsConnected(false);
          if (onComplete) onComplete(data.data);
          break;
        case 'error':
          setIsConnected(false);
          if (onLog) onLog(`Error: ${data.message}`, null);
          break;
        default:
          break;
      }
    });

    return () => unsub();
  }, [sessionId, onLog, onComplete]);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-700/30 to-gray-800/30 border-b border-white/10 px-4 py-3 flex items-center justify-between backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full animate-pulse ${isConnected ? 'bg-primary-400' : 'bg-gray-500'}`} />
          <span className={`text-sm font-medium ${isConnected ? 'text-primary-300' : 'text-gray-400'}`}>
            {isConnected ? 'Live Stream' : 'Idle'}
          </span>
        </div>
        <span className="text-xs text-gray-400">Browser Feed</span>
      </div>

      {/* Browser Frame */}
      <div className="relative bg-gradient-to-br from-gray-950 to-gray-900 flex-1 flex items-center justify-center overflow-hidden">
        {/* Last action overlay */}
        {lastAction && (
          <div className="absolute top-3 right-3 z-20 bg-black/60 text-xs text-gray-100 rounded-md p-2 backdrop-blur-sm flex items-center gap-2">
            <div className="font-medium">{lastAction.action}</div>
            {lastAction.details?.url && (
              <button
                onClick={() => window.open(lastAction.details.url, '_blank')}
                className="btn btn-secondary px-2 py-1 text-xs"
              >
                Open
              </button>
            )}
            <button
              onClick={() => setLastAction(null)}
              aria-label="Dismiss action"
              className="text-gray-300 hover:text-white ml-1"
            >
              ✕
            </button>
          </div>
        )}
        {currentFrame ? (
          <img
            ref={imgRef}
            src={currentFrame}
            alt="Live browser feed"
            className="w-full h-full object-contain max-h-[60vh] sm:max-h-[70vh] fade-in"
          />
        ) : (
          <div className="text-center px-4">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary-500/20 to-primary-500/10 flex items-center justify-center">
              <svg className="w-8 h-8 text-primary-400 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5a4 4 0 100-8 4 4 0 000 8z" />
              </svg>
            </div>
            <div className="text-gray-400 text-sm font-medium mb-2">Waiting for browser stream...</div>
            <div className="text-xs text-gray-500">Start a research session to view the live browser</div>
          </div>
        )}
      </div>
    </div>
  );
}

