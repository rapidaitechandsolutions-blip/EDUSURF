import Notebook from '../models/Notebook.js';

/**
 * Get all notebooks for user
 */
export const getNotebooks = async (req, res, next) => {
  try {
    const notebooks = await Notebook.find({ userId: req.user._id })
      .sort({ updatedAt: -1 })
      .select('title createdAt updatedAt entries');

    res.json({ notebooks });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single notebook
 */
export const getNotebook = async (req, res, next) => {
  try {
    const { id } = req.params;
    const notebook = await Notebook.findOne({
      _id: id,
      userId: req.user._id
    });

    if (!notebook) {
      return res.status(404).json({ message: 'Notebook not found' });
    }

    res.json({ notebook });
  } catch (error) {
    next(error);
  }
};

/**
 * Create new notebook
 */
export const createNotebook = async (req, res, next) => {
  try {
    const { title } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const notebook = new Notebook({
      userId: req.user._id,
      title: title.trim(),
      entries: []
    });

    await notebook.save();

    res.status(201).json({ notebook });
  } catch (error) {
    next(error);
  }
};

/**
 * Update notebook
 */
export const updateNotebook = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title } = req.body;

    const notebook = await Notebook.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { title: title?.trim(), updatedAt: Date.now() },
      { new: true }
    );

    if (!notebook) {
      return res.status(404).json({ message: 'Notebook not found' });
    }

    res.json({ notebook });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete notebook
 */
export const deleteNotebook = async (req, res, next) => {
  try {
    const { id } = req.params;

    const notebook = await Notebook.findOneAndDelete({
      _id: id,
      userId: req.user._id
    });

    if (!notebook) {
      return res.status(404).json({ message: 'Notebook not found' });
    }

    res.json({ message: 'Notebook deleted successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * Add entry to notebook
 */
export const addEntry = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { prompt, ai_response, web_pages, browser_logs, screenshots, status } = req.body;

    const notebook = await Notebook.findOne({
      _id: id,
      userId: req.user._id
    });

    if (!notebook) {
      return res.status(404).json({ message: 'Notebook not found' });
    }

    const entry = {
      prompt,
      ai_response: ai_response || {},
      web_pages: web_pages || [],
      browser_logs: browser_logs || [],
      screenshots: screenshots || [],
      status: status || 'completed'
    };

    notebook.entries.push(entry);
    await notebook.save();

    res.status(201).json({ entry: notebook.entries[notebook.entries.length - 1] });
  } catch (error) {
    next(error);
  }
};

/**
 * Update entry in notebook
 */
export const updateEntry = async (req, res, next) => {
  try {
    const { id, entryId } = req.params;
    const updateData = req.body;

    const notebook = await Notebook.findOne({
      _id: id,
      userId: req.user._id
    });

    if (!notebook) {
      return res.status(404).json({ message: 'Notebook not found' });
    }

    const entry = notebook.entries.id(entryId);
    if (!entry) {
      return res.status(404).json({ message: 'Entry not found' });
    }

    Object.assign(entry, updateData);
    await notebook.save();

    res.json({ entry });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete entry from notebook
 */
export const deleteEntry = async (req, res, next) => {
  try {
    const { id, entryId } = req.params;

    const notebook = await Notebook.findOne({
      _id: id,
      userId: req.user._id
    });

    if (!notebook) {
      return res.status(404).json({ message: 'Notebook not found' });
    }

    notebook.entries.pull(entryId);
    await notebook.save();

    res.json({ message: 'Entry deleted successfully' });
  } catch (error) {
    next(error);
  }
};

