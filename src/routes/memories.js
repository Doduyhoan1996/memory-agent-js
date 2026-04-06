import express from 'express';
import memoryService from '../services/memoryService.js';

const router = express.Router();

/**
 * Manual Semantic Search
 * GET /api/memories/search?query=...&session_id=...
 */
router.get('/search', async (req, res) => {
  const { query, session_id } = req.query;
  
  if (!query || !session_id) {
    return res.status(400).json({ error: 'Missing query or session_id parameter' });
  }
  
  try {
    const memories = await memoryService.findRelevantMemories(session_id, query, 5);
    res.json(memories);
  } catch (err) {
    res.status(500).json({ error: 'Search failed' });
  }
});

/**
 * Manual Trigger for Summarization
 * POST /api/memories/extract
 */
router.post('/extract', async (req, res) => {
  const { session_id, type } = req.body;
  
  if (!session_id) {
      return res.status(400).json({ error: 'session_id is required' });
  }
  
  try {
    const summary = await memoryService.extractLongTermMemory(session_id);
    res.json({ message: 'Summary extracted and saved.', content: summary });
  } catch (err) {
    res.status(500).json({ error: 'Extraction failed' });
  }
});

export default router;
