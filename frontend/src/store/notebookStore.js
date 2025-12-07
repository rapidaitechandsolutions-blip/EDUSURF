import { create } from 'zustand';
import api from '../lib/axios';

const useNotebookStore = create((set, get) => ({
  notebooks: [],
  currentNotebook: null,
  loading: false,
  error: null,

  fetchNotebooks: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/notebooks');
      set({ notebooks: response.data.notebooks, loading: false });
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch notebooks';
      set({ error: message, loading: false });
    }
  },

  fetchNotebook: async (id) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/notebooks/${id}`);
      set({ currentNotebook: response.data.notebook, loading: false });
      return response.data.notebook;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch notebook';
      set({ error: message, loading: false });
      return null;
    }
  },

  createNotebook: async (title) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/notebooks', { title });
      const newNotebook = response.data.notebook;
      set((state) => ({
        notebooks: [newNotebook, ...state.notebooks],
        loading: false
      }));
      return newNotebook;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create notebook';
      set({ error: message, loading: false });
      return null;
    }
  },

  updateNotebook: async (id, title) => {
    set({ loading: true, error: null });
    try {
      const response = await api.put(`/notebooks/${id}`, { title });
      const updatedNotebook = response.data.notebook;
      set((state) => ({
        notebooks: state.notebooks.map((nb) =>
          nb._id === id ? updatedNotebook : nb
        ),
        currentNotebook: state.currentNotebook?._id === id ? updatedNotebook : state.currentNotebook,
        loading: false
      }));
      return updatedNotebook;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update notebook';
      set({ error: message, loading: false });
      return null;
    }
  },

  deleteNotebook: async (id) => {
    set({ loading: true, error: null });
    try {
      await api.delete(`/notebooks/${id}`);
      set((state) => ({
        notebooks: state.notebooks.filter((nb) => nb._id !== id),
        currentNotebook: state.currentNotebook?._id === id ? null : state.currentNotebook,
        loading: false
      }));
      return true;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete notebook';
      set({ error: message, loading: false });
      return false;
    }
  },

  startResearch: async (notebookId, prompt) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/engine/research', { notebookId, prompt });
      
      // FIX: Reset loading to false on success so the UI unlocks
      set({ loading: false });
      
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to start research';
      set({ error: message, loading: false });
      return null;
    }
  },

  /**
   * Manually update a specific entry in the current notebook.
   * Call this when the WebSocket returns the 'complete' event to
   * display results immediately without a page refresh.
   */
  updateEntry: (notebookId, entryId, data) => {
    set((state) => {
      // If we are not viewing this notebook, do nothing
      if (state.currentNotebook?._id !== notebookId) return state;

      const updatedEntries = state.currentNotebook.entries.map((entry) => {
        // Match either the temporary ID or the real database ID
        if (entry._id === entryId || entry._id === data._id) {
          return { ...entry, ...data, status: 'completed' };
        }
        return entry;
      });

      return {
        currentNotebook: {
          ...state.currentNotebook,
          entries: updatedEntries
        }
      };
    });
  }
}));

export default useNotebookStore;