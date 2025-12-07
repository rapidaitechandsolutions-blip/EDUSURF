import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import useNotebookStore from '../store/notebookStore';
import LiveBrowserFeed from '../components/LiveBrowserFeed';
import ActionLogPanel from '../components/ActionLogPanel';
import Timeline from '../components/Timeline';
import ResearchViewer from '../components/ResearchViewer';
import PromptInput from '../components/PromptInput';
import Header from '../components/Header';

export default function Notebook() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentNotebook, fetchNotebook, startResearch, updateEntry, loading } = useNotebookStore();
  
  const [sessionId, setSessionId] = useState(null);
  const [currentEntry, setCurrentEntry] = useState(null);
  const [logs, setLogs] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);
  const promptRef = useRef(null);

  useEffect(() => {
    if (id) {
      fetchNotebook(id).then((notebook) => {
        if (notebook && notebook.entries.length > 0 && !isProcessing) {
          setCurrentEntry(notebook.entries[notebook.entries.length - 1]);
        }
      });
    }
  }, [id, fetchNotebook]); 

  // Keyboard shortcut: '/' focuses the prompt input
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && !(e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        promptRef.current?.focus?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSendPrompt = async (prompt) => {
    if (!id || !prompt) return;

    setIsProcessing(true);
    setLogs([]);
    setSessionId(null); 

    const tempEntry = {
      _id: `pending-${Date.now()}`,
      prompt: prompt,
      status: 'processing', 
      createdAt: new Date().toISOString(),
      ai_response: null,
      web_pages: []
    };
    setCurrentEntry(tempEntry);
    
    try {
      const result = await startResearch(id, prompt);
      if (result && result.sessionId) {
        setSessionId(result.sessionId);
        if (result.entryId) {
             setCurrentEntry(prev => ({ ...prev, _id: result.entryId }));
        }
      }
    } catch (error) {
      console.error('Failed to start research:', error);
      setIsProcessing(false);
      setCurrentEntry(prev => ({ ...prev, status: 'failed' }));
    }
  };

  const handleLog = (message, metadata) => {
    setLogs((prev) => [
      ...prev,
      {
        message,
        metadata,
        timestamp: Date.now()
      }
    ]);
  };

  useEffect(() => {
    const onClear = () => setLogs([]);
    window.addEventListener('clearActionLogs', onClear);
    return () => window.removeEventListener('clearActionLogs', onClear);
  }, []);

  // INSTANT UPDATE HANDLER
  const handleComplete = async (data) => {
    console.log('Research complete, updating UI with:', data);
    
    setSessionId(null);
    setIsProcessing(false); 
    
    try {
      if (currentEntry) {
          const completedEntry = {
              ...currentEntry,
              status: 'completed', 
              ai_response: data.ai_response,
              web_pages: data.web_pages,
          };
          setCurrentEntry(completedEntry);

          if (updateEntry && currentEntry._id) {
              updateEntry(id, currentEntry._id, { ...data, status: 'completed' });
          }
      }
    } catch (err) {
      console.error('Error updating UI on completion:', err);
    }
  };

  if (!currentNotebook && loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header title="Notebook" />
        <div className="flex-1 flex overflow-hidden p-4">
          <div className="w-64 hidden sm:block">
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton h-12 w-full mb-2" />
              ))}
            </div>
          </div>
          <div className="flex-1 pl-0 sm:pl-6">
            <div className="space-y-4">
              <div className="skeleton h-8 w-3/4" />
              <div className="skeleton h-6 w-1/2" />
              <div className="skeleton h-64 w-full mt-2" />
            </div>
          </div>
          <div className="w-96 hidden sm:block pl-6">
            <div className="skeleton h-48 w-full mb-4" />
            <div className="skeleton h-40 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!currentNotebook) return <div>Notebook not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header
        showBack
        onBack={() => navigate('/dashboard')}
        title={currentNotebook.title}
        onToggleSidebar={() => setSidebarOpen(true)}
        subtitle={`${currentNotebook.entries?.length || 0} entries`}
      />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden bg-gradient-to-br from-gray-900 via-gray-900 to-gray-950">
        {/* Left Sidebar - Entries */}
        <div className="w-64 bg-gradient-to-b from-gray-800/50 to-gray-900/50 border-r border-white/10 overflow-y-auto backdrop-blur-md hidden sm:flex flex-col">
          <div className="p-4 border-b border-white/5">
            <h2 className="text-sm font-bold gradient-text">Research History</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-3">
            <div className="space-y-2">
              {currentNotebook.entries?.map((entry, index) => (
                <button
                  key={entry._id}
                  onClick={() => setCurrentEntry(entry)}
                  className={`w-full text-left py-3 px-3 rounded-lg min-h-[64px] border transition-all transform hover:-translate-y-0.5 ${
                    currentEntry?._id === entry._id
                      ? 'border-primary-500/50 bg-primary-500/20 text-primary-100'
                      : 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 text-gray-300'
                  }`}
                >
                  <div className="text-sm font-medium line-clamp-2 content-fade show">
                    {entry.prompt}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {new Date(entry.createdAt).toLocaleDateString()}
                  </div>
                  <div className="text-xs mt-2">
                    <span
                      className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                        entry.status === 'completed'
                          ? 'bg-green-500/20 text-green-300'
                          : entry.status === 'processing'
                          ? 'bg-yellow-500/20 text-yellow-300'
                          : entry.status === 'failed'
                          ? 'bg-red-500/20 text-red-300'
                          : 'bg-gray-500/20 text-gray-300'
                      }`}
                    >
                      {entry.status}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile drawer for entries */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 sm:hidden">
            <div
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            <div className="absolute left-0 top-0 bottom-0 w-72 bg-gradient-to-b from-gray-800/90 to-gray-900/90 border-r border-white/10 p-4 overflow-y-auto backdrop-blur-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold gradient-text">Research History</h3>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="btn btn-secondary p-2 text-xs"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-2">
                  {currentNotebook.entries?.map((entry) => (
                  <button
                    key={entry._id}
                    onClick={() => {
                      setCurrentEntry(entry);
                      setSidebarOpen(false);
                    }}
                    className={`w-full text-left py-3 px-3 rounded-lg min-h-[64px] border transition-all ${
                      currentEntry?._id === entry._id
                        ? 'border-primary-500/50 bg-primary-500/20 text-primary-100'
                        : 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 text-gray-300'
                    }`}
                  >
                    <div className="text-sm font-medium mb-1 line-clamp-2">{entry.prompt}</div>
                    <div className="text-xs text-gray-400">{new Date(entry.createdAt).toLocaleDateString()}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Center Panel - Research Results */}
        <div className="flex-1 overflow-hidden flex flex-col pb-24">
          {currentEntry ? (
            <div className="flex-1 overflow-y-auto">
              <div className="p-4 sm:p-6">
                <div className="max-w-4xl mx-auto space-y-6">
                  {/* Entry Header Card */}
                  <div className="card fade-in p-4 sm:p-6 border-l-4 border-primary-500 space-y-2">
                    <h2 className="text-xl sm:text-2xl font-bold gradient-text">
                      {currentEntry.prompt}
                    </h2>
                    <p className="text-xs text-gray-400">
                      {new Date(currentEntry.createdAt).toLocaleString()}
                    </p>
                    <div className="flex items-center gap-2 pt-2">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                        currentEntry.status === 'completed'
                          ? 'bg-green-500/20 text-green-300'
                          : currentEntry.status === 'processing'
                          ? 'bg-yellow-500/20 text-yellow-300'
                          : currentEntry.status === 'failed'
                          ? 'bg-red-500/20 text-red-300'
                          : 'bg-gray-500/20 text-gray-300'
                      }`}>
                        {currentEntry.status}
                      </span>
                    </div>
                  </div>

                  {/* Research Results */}
                  <div className="space-y-6 pb-6">
                    <ResearchViewer entry={currentEntry} />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary-500/20 to-primary-500/10 flex items-center justify-center animate-pulse">
                  <BookOpen className="w-10 h-10 text-primary-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-300 mb-2">
                  No entry selected
                </h3>
                <p className="text-gray-500 text-sm">
                  Select an entry from the sidebar or start a new research
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel - Live Browser Feed & Logs */}
        <div className="w-96 bg-gradient-to-b from-gray-800/40 to-gray-900/40 border-l border-white/10 flex flex-col hidden sm:flex backdrop-blur-md pb-24">
          <div className="max-h-40 overflow-y-auto border-b border-white/5">
             <Timeline pages={currentEntry?.web_pages || []} onJump={(page) => {
                if(page && page.url) window.open(page.url, '_blank');
             }} />
          </div>

          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <h2 className="text-sm font-bold gradient-text">Live Browser</h2>
            {sessionId && (
                <div className="text-xs text-primary-400 animate-pulse flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-primary-400"></span>
                Live
                </div>
            )}
          </div>
          <div className="flex-1 overflow-hidden flex flex-col p-3 gap-3">
            {/* FIXED HEIGHT CONTAINER for Live Browser */}
            <div className="h-80 shrink-0 card fade-in">
              <div className={`content-fade ${sessionId ? 'show' : ''} h-full`}>
                {sessionId ? (
                  <LiveBrowserFeed
                    sessionId={sessionId}
                    onLog={handleLog}
                    onComplete={handleComplete}
                  />
                ) : (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-gray-500 text-xs text-center px-4">
                      <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-gray-700/50 flex items-center justify-center">
                        <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      Ready to stream
                    </div>
                  </div>
                )}
              </div>
            </div>
            {/* FIXED HEIGHT CONTAINER for Action Logs */}
            <div className="h-48 shrink-0 card fade-in">
              <ActionLogPanel logs={logs} />
            </div>
          </div>
        </div>

        {/* Mobile floating toggle */}
        <button
          className="fab sm:hidden"
          style={{ bottom: '90px' }}
          onClick={() => setRightOpen(true)}
          aria-label="Open live browser"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 8h18M3 16h18M7 8v8M17 8v8" />
          </svg>
        </button>

        {/* Mobile right panel drawer */}
        {rightOpen && (
          <div className="fixed inset-0 z-50 sm:hidden">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setRightOpen(false)} />
            <div className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-gradient-to-b from-gray-800/90 to-gray-900/90 border-l border-white/10 p-4 overflow-y-auto backdrop-blur-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold gradient-text">Live Browser</h3>
                <button onClick={() => setRightOpen(false)} className="btn btn-secondary p-2 text-xs">✕</button>
              </div>
              <div className="space-y-3">
                <div className="h-72 card fade-in">
                  {sessionId ? (
                    <LiveBrowserFeed sessionId={sessionId} onLog={handleLog} onComplete={handleComplete} />
                  ) : (
                    <div className="h-full flex items-center justify-center">
                      <div className="text-gray-500 text-xs text-center px-4">
                        <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-gray-700/50 flex items-center justify-center">
                          <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        Ready to stream
                      </div>
                    </div>
                  )}
                </div>
                <div className="h-48 card fade-in">
                  <ActionLogPanel logs={logs} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Prompt Input - FIXED POSITION */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-gradient-to-t from-gray-950 via-gray-900 to-gray-900/95 backdrop-blur-md p-3 shadow-[0_-5px_20px_rgba(0,0,0,0.5)]">
        <div className="max-w-6xl mx-auto">
          <PromptInput ref={promptRef} onSend={handleSendPrompt} loading={isProcessing || loading} />
        </div>
      </div>
    </div>
  );
}