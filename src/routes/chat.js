import express from 'express';
import aiService from '../services/aiService.js';
import memoryService from '../services/memoryService.js';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();
const systemPromptDefault = process.env.SYSTEM_PROMPT || "Bạn là một trợ lý thông minh.";

/**
 * Chat endpoint
 * POST /api/chat
 */
router.post('/', async (req, res) => {
  const { session_id, message } = req.body;
  
  if (!session_id || !message) {
    return res.status(400).json({ error: 'session_id and message are required' });
  }
  
  try {
    console.log(`Processing message for session ${session_id}...`);
    
    // 1. Retrieve relevant memories (Semantic Memory / RAG)
    const memories = await memoryService.findRelevantMemories(session_id, message, 5);
    const contextStr = memories.length > 0 
      ? `\nKiến thức có liên quan từ quá khứ:\n${memories.map(m => `- ${m.content}`).join('\n')}\n`
      : "";
    
    // 2. Retrieve recent working history
    const history = memoryService.getWorkingMemory(session_id, 10);
    
    // 3. Assemble full messages array for LLM
    const chatMessages = [
      { role: 'system', content: `${systemPromptDefault}${contextStr}` },
      ...history,
      { role: 'user', content: message }
    ];
    
    // 4. Generate AI response
    const reply = await aiService.generateChatCompletion(chatMessages);
    
    // 5. Store both messages in background
    await memoryService.addMessage(session_id, 'user', message);
    await memoryService.addMessage(session_id, 'assistant', reply);
    
    // 6. Return reply to client
    res.json({
      reply,
      tokens_estimated: 0, // Placeholder
      memory_updated: memories.length > 0
    });
    
  } catch (err) {
    console.error('Chat error details:', err.message);
    res.status(500).json({ error: 'Internal server error processing AI chat' });
  }
});

export default router;
