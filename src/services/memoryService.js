import db from '../db/database.js';
import aiService from './aiService.js';
import { estimateTokens } from '../utils/tokenCounter.js';

export class MemoryService {
  /**
   * Saves a message to the database
   */
  async addMessage(sessionId, role, content) {
    const tokens = estimateTokens(content);
    
    const stmt = db.prepare(`
      INSERT INTO messages (session_id, role, content, tokens)
      VALUES (?, ?, ?, ?)
    `);
    
    const info = stmt.run(sessionId, role, content, tokens);
    
    // Automatic Micro-Summary check (every 10 messages)
    const countStmt = db.prepare('SELECT COUNT(*) as count FROM messages WHERE session_id = ?');
    const { count } = countStmt.get(sessionId);
    
    if (count > 0 && count % 10 === 0) {
      // Trigger summary in background (not awaiting to keep chat responsive)
      this.createMicroSummary(sessionId).catch(err => console.error('Micro summary error:', err.message));
    }
    
    return info.lastInsertRowid;
  }

  /**
   * Fetch recent messages from database
   */
  getWorkingMemory(sessionId, limit = 15) {
    const stmt = db.prepare(`
      SELECT role, content FROM messages 
      WHERE session_id = ? 
      ORDER BY id DESC 
      LIMIT ?
    `);
    
    // We reverse to get them in chronological order
    return stmt.all(sessionId, limit).reverse();
  }

  /**
   * Search for context relevant memories using vector search
   */
  async findRelevantMemories(sessionId, query, k = 5) {
    try {
      const embedding = await aiService.generateEmbedding(query);
      
      // Query sqlite-vec
      const stmt = db.prepare(`
        SELECT 
          m.content,
          m.importance,
          v.distance
        FROM vec_memories v
        JOIN memories m ON m.id = v.rowid
        WHERE v.embedding MATCH ?
          AND v.k = ?
        ORDER BY v.distance ASC
      `);
      
      // sqlite-vec expects Float32Array
      return stmt.all(new Float32Array(embedding), k);
    } catch (err) {
      console.error('Vector search error:', err.message);
      return [];
    }
  }

  /**
   * Create summary and store in vector db
   */
  async createMicroSummary(sessionId) {
    console.log(`Automatic micro-summarization for session ${sessionId}...`);
    
    // Get last 12 messages for richer context
    const messages = this.getWorkingMemory(sessionId, 12);
    
    const summary = await aiService.extractMicroSummary(messages);
    const importance = await aiService.detectImportance(summary);
    const embedding = await aiService.generateEmbedding(summary);
    
    // Transactional save to both tables
    const transaction = db.transaction(() => {
      const memStmt = db.prepare(`
        INSERT INTO memories (session_id, type, content, importance)
        VALUES (?, 'micro', ?, ?)
      `);
      const memInfo = memStmt.run(sessionId, summary, importance);
      const memoryId = memInfo.lastInsertRowid;
      
      const vecStmt = db.prepare(`
        INSERT INTO vec_memories(rowid, embedding)
        VALUES (?, ?)
      `);
      vecStmt.run(memoryId, new Float32Array(embedding));
    });
    
    transaction();
    console.log('Micro-summary saved.');
    return summary;
  }

  /**
   * Manual trigger for importance extraction
   */
  async extractLongTermMemory(sessionId) {
    // Similar to micro-summary but can be more exhaustive
    const messages = this.getWorkingMemory(sessionId, 50); // Get last 50
    const summary = await aiService.extractMicroSummary(messages); // Could use a different prompt here too
    const importance = await aiService.detectImportance(summary);
    const embedding = await aiService.generateEmbedding(summary);
    
    const transaction = db.transaction(() => {
      const memStmt = db.prepare(`
        INSERT INTO memories (session_id, type, content, importance)
        VALUES (?, 'long-term', ?, ?)
      `);
      const memInfo = memStmt.run(sessionId, summary, importance);
      const memoryId = memInfo.lastInsertRowid;
      
      const vecStmt = db.prepare(`
        INSERT INTO vec_memories(rowid, embedding)
        VALUES (?, ?)
      `);
      vecStmt.run(memoryId, new Float32Array(embedding));
    });
    
    transaction();
    return summary;
  }
}

export default new MemoryService();
