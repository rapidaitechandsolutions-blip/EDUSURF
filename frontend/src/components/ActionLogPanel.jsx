import { useEffect, useRef, useState } from 'react';
import { Terminal } from 'lucide-react';

export default function ActionLogPanel({ logs }) {
  const logEndRef = useRef(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const getLogColor = (message) => {
    if (message.includes('Error') || message.includes('error')) return 'text-red-400';
    if (message.includes('Action') || message.includes('action')) return 'text-yellow-400';
    if (message.includes('Extracting') || message.includes('Navigating')) return 'text-blue-400';
    if (message.includes('Completed') || message.includes('completed')) return 'text-green-400';
    return 'text-gray-300';
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-gradient-to-br from-gray-800/30 to-gray-900/30 backdrop-blur-sm rounded-lg border border-white/5">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-700/30 to-gray-800/30 border-b border-white/10 px-4 py-3 flex items-center gap-2 backdrop-blur-sm flex-shrink-0">
        <Terminal className="w-4 h-4 text-yellow-400" />
        <span className="text-sm font-bold text-yellow-300">Action Logs</span>
        <div className="ml-3 flex items-center gap-2 text-xs">
          <button onClick={() => setFilter('all')} className={`px-2 py-1 rounded ${filter==='all' ? 'bg-white/10' : 'bg-transparent'}`}>All</button>
          <button onClick={() => setFilter('action')} className={`px-2 py-1 rounded ${filter==='action' ? 'bg-white/10' : 'bg-transparent'}`}>Actions</button>
          <button onClick={() => setFilter('log')} className={`px-2 py-1 rounded ${filter==='log' ? 'bg-white/10' : 'bg-transparent'}`}>Logs</button>
          <button onClick={() => setFilter('error')} className={`px-2 py-1 rounded ${filter==='error' ? 'bg-white/10' : 'bg-transparent'}`}>Errors</button>
        </div>
        {logs.length > 0 && (
          <span className="ml-auto text-xs bg-yellow-500/20 text-yellow-300 px-2 py-1 rounded-full font-medium">
            {logs.length}
          </span>
        )}
        <div className="ml-2">
          <button
            onClick={() => {
              // Emit a custom event so parent can clear logs if necessary
              const evt = new CustomEvent('clearActionLogs');
              window.dispatchEvent(evt);
            }}
            className="btn btn-secondary px-2 py-1 text-xs"
          >Clear</button>
        </div>
      </div>

      {/* Logs */}
      <div className="flex-1 overflow-y-auto p-3 font-mono text-xs space-y-1 scroll-smooth" aria-live="polite">
        {logs.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <div className="text-gray-600 text-2xl mb-2">─</div>
              <div className="text-xs">No logs yet</div>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5" role="list">
            {logs
              .filter((log) => {
                if (filter === 'all') return true;
                if (filter === 'action') return (log.metadata && log.metadata.action) || log.message.toLowerCase().includes('action');
                if (filter === 'error') return log.message.toLowerCase().includes('error');
                if (filter === 'log') return !log.message.toLowerCase().includes('error');
                return true;
              })
              .map((log, index) => (
                <div
                  key={index}
                  className={`fade-in transition-colors hover:bg-white/5 p-3 rounded flex items-start gap-2 min-h-[48px] hit-target focus:outline-none focus:ring-2 focus:ring-yellow-400 ${getLogColor(log.message)}`}
                  style={{ animationDelay: `${index * 50}ms` }}
                  tabIndex={0}
                  role="listitem"
                  aria-label={`Log: ${log.message}`}
                >
                  <div className="flex-shrink-0 text-gray-600 mr-2">[{new Date(log.timestamp).toLocaleTimeString()}]</div>
                  <div className="flex-1">
                    <div className="text-gray-300">{log.message}</div>
                    {log.metadata && log.metadata.url && (
                      <div className="text-xs text-primary-300 mt-1 flex items-center gap-2">
                        <a href={log.metadata.url} target="_blank" rel="noopener noreferrer" className="underline">Open source</a>
                        <button onClick={() => navigator.clipboard?.writeText(log.metadata.url)} className="text-xs text-gray-400 hover:text-gray-200">Copy URL</button>
                      </div>
                    )}
                  </div>
                  <div className="flex-shrink-0 flex items-center gap-2">
                    <button onClick={() => navigator.clipboard?.writeText(log.message)} className="btn btn-secondary px-2 py-1 text-xs">Copy</button>
                  </div>
                </div>
              ))}
          </div>
        )}
        <div ref={logEndRef} />
      </div>
    </div>
  );
}

