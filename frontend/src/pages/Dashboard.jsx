import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, BookOpen, Trash2, Sparkles } from 'lucide-react';
import useUserStore from '../store/userStore';
import useNotebookStore from '../store/notebookStore';
import Header from '../components/Header';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useUserStore();
  const { notebooks, fetchNotebooks, createNotebook, deleteNotebook, loading } = useNotebookStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newNotebookTitle, setNewNotebookTitle] = useState('');
  const createInputRef = useRef(null);

  useEffect(() => {
    fetchNotebooks();
  }, [fetchNotebooks]);

  const handleCreateNotebook = async (e) => {
    e.preventDefault();
    if (!newNotebookTitle.trim()) return;

    const notebook = await createNotebook(newNotebookTitle.trim());
    if (notebook) {
      setShowCreateModal(false);
      setNewNotebookTitle('');
      navigate(`/notebook/${notebook._id}`);
    }
  };

  const handleDeleteNotebook = async (e, id) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this notebook?')) {
      await deleteNotebook(id);
    }
  };

  // Manage modal focus, ESC to close, and prevent background scroll
  useEffect(() => {
    if (!showCreateModal) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') {
        setShowCreateModal(false);
        setNewNotebookTitle('');
      }
    };

    window.addEventListener('keydown', onKey);
    // Focus the input when modal opens
    setTimeout(() => createInputRef.current?.focus?.(), 50);

    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [showCreateModal]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      <Header title="EduSurf" subtitle="Live Research Platform" />

      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary-500/10 to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
          <div className="text-center mb-12 slide-up">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Sparkles className="w-6 h-6 text-primary-400" />
              <h1 className="text-4xl sm:text-5xl font-bold">
                <span className="gradient-text">Welcome, {user?.name?.split(' ')[0]}!</span>
              </h1>
            </div>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              Dive into intelligent research with live browser automation and AI-powered insights
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-16">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-3">
          <div>
            <h2 className="text-2xl font-bold text-white">My Notebooks</h2>
            <p className="text-sm text-gray-400 mt-1">{notebooks.length} research sessions</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn btn-primary flex items-center gap-2 group w-full sm:w-auto justify-center sm:justify-start"
          >
            <Plus className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
            New Research
          </button>
        </div>

        {loading && notebooks.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card p-6 animate-pulse">
                <div className="skeleton h-6 w-3/4 mb-4" />
                <div className="skeleton h-4 w-1/2 mb-3" />
                <div className="skeleton h-3 w-2/3" />
              </div>
            ))}
          </div>
        ) : notebooks.length === 0 ? (
          <div className="text-center py-16 fade-in">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary-500/20 mb-6">
              <BookOpen className="w-10 h-10 text-primary-400" />
            </div>
            <h3 className="text-2xl font-semibold text-white mb-2">No research sessions yet</h3>
            <p className="text-gray-400 mb-6">Start your first research to explore the power of intelligent browsing</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn btn-primary"
            >
              Create First Research
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {notebooks.map((notebook, idx) => (
              <div
                key={notebook._id}
                onClick={() => navigate(`/notebook/${notebook._id}`)}
                className="card cursor-pointer group relative overflow-hidden fade-in min-h-[96px]"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                {/* Gradient overlay on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary-500/0 to-primary-500/0 group-hover:from-primary-500/20 group-hover:to-primary-500/10 transition-all duration-300" />
                
                <div className="relative flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 rounded-full bg-primary-400 pulse-dot" />
                      <h3 className="text-lg font-semibold text-white group-hover:text-primary-300 transition-colors">
                        {notebook.title}
                      </h3>
                    </div>
                    <p className="text-sm text-gray-400">
                      {notebook.entries?.length || 0} research entries
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      Updated {new Date(notebook.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={(e) => handleDeleteNotebook(e, notebook._id)}
                    className="text-gray-400 hover:text-red-400 transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100 p-1"
                    aria-label="Delete notebook"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 fade-in" role="dialog" aria-modal="true" aria-labelledby="create-research-title">
          <div className="card w-full max-w-md scale-in">
            <h3 id="create-research-title" className="text-2xl font-bold text-white mb-4">Create New Research</h3>
            <form onSubmit={handleCreateNotebook}>
              <div className="mb-6">
                <label htmlFor="title" className="block text-sm font-medium text-gray-300 mb-2">
                  Research Topic
                </label>
                <input
                  id="title"
                  ref={createInputRef}
                  type="text"
                  value={newNotebookTitle}
                  onChange={(e) => setNewNotebookTitle(e.target.value)}
                  className="input"
                  placeholder="e.g., Latest AI developments, Market trends..."
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setNewNotebookTitle('');
                  }}
                  className="btn btn-secondary w-full sm:flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary w-full sm:w-auto"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

