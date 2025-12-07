import express from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  getNotebooks,
  getNotebook,
  createNotebook,
  updateNotebook,
  deleteNotebook,
  addEntry,
  updateEntry,
  deleteEntry
} from '../controllers/notebookController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Notebook routes
router.get('/', getNotebooks);
router.get('/:id', getNotebook);
router.post('/', createNotebook);
router.put('/:id', updateNotebook);
router.delete('/:id', deleteNotebook);

// Entry routes
router.post('/:id/entries', addEntry);
router.put('/:id/entries/:entryId', updateEntry);
router.delete('/:id/entries/:entryId', deleteEntry);

export default router;

