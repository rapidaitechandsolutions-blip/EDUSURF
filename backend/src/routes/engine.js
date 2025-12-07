import express from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { startResearch } from '../controllers/engineController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Research engine routes
router.post('/research', startResearch);

export default router;

