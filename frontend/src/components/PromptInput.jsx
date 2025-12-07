import { useState, forwardRef, useImperativeHandle, useRef } from 'react';
import { Send, Loader2 } from 'lucide-react';

const PromptInput = forwardRef(function PromptInput({ onSend, loading }, ref) {
  const [prompt, setPrompt] = useState('');
  const inputRef = useRef(null);

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus?.(),
  }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (prompt.trim() && !loading) {
      onSend(prompt.trim());
      setPrompt('');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-white/10 bg-gradient-to-t from-gray-950 via-gray-900 to-gray-900/50 backdrop-blur-md p-4 sticky bottom-0 z-40"
      aria-label="Research input"
    >
      <div className="max-w-4xl w-full mx-auto flex gap-3 items-center">
        <input
          ref={inputRef}
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask something (e.g., 'Summarize the latest AI news') — press Enter to send"
          className="input flex-1"
          disabled={loading}
          aria-label="Research prompt"
        />
        <button
          type="submit"
          disabled={loading || !prompt.trim()}
          className="btn btn-primary flex items-center gap-2 flex-shrink-0"
          aria-disabled={loading || !prompt.trim()}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="hidden sm:inline">Processing</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
});

export default PromptInput;

