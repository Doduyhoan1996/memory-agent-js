import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../db/database.js';

const router = express.Router();

/**
 * Handle new session creation
 * POST /api/sessions
 */
router.post('/', (req, res) => {
  const { title } = req.body;
  const newSessionId = uuidv4();
  const sessionTitle = title || `Phiên mới ${new Date().toLocaleString()}`;
  
  try {
    const stmt = db.prepare('INSERT INTO sessions (id, title) VALUES (?, ?)');
    stmt.run(newSessionId, sessionTitle);
    
    res.status(201).json({ id: newSessionId, title: sessionTitle, created_at: new Date().toISOString() });
  } catch (err) {
    console.error('Session creation error:', err.message);
    res.status(500).json({ error: 'Failed to create session' });
  }
});

/**
 * List all sessions
 * GET /api/sessions
 */
router.get('/', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM sessions ORDER BY created_at DESC');
    const sessions = stmt.all();
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

export default router;
