import React from 'react';

export default function Timeline({ pages = [], onJump }) {
  if (!pages || pages.length === 0) {
    return (
      <div className="p-3 text-sm text-gray-500">No timeline available</div>
    );
  }

  return (
    <div className="p-3 border-b border-white/5">
      <h4 className="text-sm font-semibold text-gray-300 mb-2">Timeline</h4>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {pages.map((p, idx) => (
          <button
            key={idx}
            onClick={() => onJump && onJump(p, idx)}
            className="flex-shrink-0 w-28 bg-white/5 rounded-lg p-2 hover:bg-white/8 focus:outline-none focus:ring-2 focus:ring-primary-400"
          >
            <div className="w-full h-16 bg-gray-800 rounded overflow-hidden flex items-center justify-center mb-2">
              {p.screenshot ? (
                <img src={`data:image/jpeg;base64,${p.screenshot}`} alt={p.title || p.url} className="w-full h-full object-cover" />
              ) : (
                <div className="text-xs text-gray-500 px-2 text-center">No thumbnail</div>
              )}
            </div>
            <div className="text-xs text-left text-gray-300 truncate">{p.title || p.url}</div>
            <div className="text-2xs text-left text-gray-500 truncate">{new URL(p.url).hostname.replace('www.', '')}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
