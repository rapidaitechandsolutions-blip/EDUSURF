import Notebook from '../models/Notebook.js';
import { BrowserEngine } from '../utils/browserEngine.js';

/**
 * Start research automation
 */
export const startResearch = async (req, res, next) => {
  try {
    const { notebookId, prompt } = req.body;

    if (!notebookId || !prompt) {
      return res.status(400).json({ message: 'Notebook ID and prompt are required' });
    }

    // Verify notebook ownership
    const notebook = await Notebook.findOne({
      _id: notebookId,
      userId: req.user._id
    });

    if (!notebook) {
      return res.status(404).json({ message: 'Notebook not found' });
    }

    // Create entry with pending status
    const entry = {
      prompt,
      status: 'processing',
      ai_response: {},
      web_pages: [],
      browser_logs: [],
      screenshots: []
    };

    notebook.entries.push(entry);
    await notebook.save();

    const entryId = notebook.entries[notebook.entries.length - 1]._id;
    const sessionId = `${notebookId}-${entryId}`;

    // Get wss from app locals (set in server.js)
    const wss = req.app.get('wss');
    
    // Start browser automation in background
    (async () => {
      const engine = new BrowserEngine(wss, sessionId);
      try {
        await engine.init();
        const results = await engine.executeResearch(prompt, notebookId, entryId);

        // Update entry with results
        const updatedNotebook = await Notebook.findOne({
          _id: notebookId,
          userId: req.user._id
        });

        const entryToUpdate = updatedNotebook.entries.id(entryId);
        if (entryToUpdate) {
          entryToUpdate.ai_response = results.aiResponse;
          entryToUpdate.web_pages = results.webPages;
          entryToUpdate.browser_logs = results.browserLogs;
          entryToUpdate.screenshots = results.screenshots;
          entryToUpdate.status = 'completed';
          await updatedNotebook.save();
        }
      } catch (error) {
        console.error('Research execution error:', error);
        
        // Update entry with error
        const updatedNotebook = await Notebook.findOne({
          _id: notebookId,
          userId: req.user._id
        });

        const entryToUpdate = updatedNotebook.entries.id(entryId);
        if (entryToUpdate) {
          entryToUpdate.status = 'failed';
          await updatedNotebook.save();
        }
      }
    })();

    res.json({
      message: 'Research started',
      sessionId,
      entryId: entryId.toString()
    });
  } catch (error) {
    next(error);
  }
};

