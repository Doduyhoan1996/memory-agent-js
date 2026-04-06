import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
  baseURL: process.env.OLLAMA_BASE_URL || 'http://localhost:11434/v1',
  apiKey: 'ollama', // Any string works for Ollama
});

const DEFAULT_CHAT_MODEL = process.env.CHAT_MODEL || 'gemma2:2b';
const DEFAULT_EMBEDDING_MODEL = process.env.EMBEDDING_MODEL || 'nomic-embed-text';

export class AIService {
  /**
   * Generates embedding for given text
   * @param {string} text 
   * @returns {Promise<number[]>}
   */
  async generateEmbedding(text) {
    try {
      const response = await openai.embeddings.create({
        model: DEFAULT_EMBEDDING_MODEL,
        input: text,
      });
      return response.data[0].embedding;
    } catch (err) {
      console.error('Embedding error:', err.message);
      throw err;
    }
  }

  /**
   * Simple chat completion with retry logic
   */
  async generateChatCompletion(messages, options = {}) {
    try {
      const response = await openai.chat.completions.create({
        model: options.model || DEFAULT_CHAT_MODEL,
        messages,
        temperature: options.temperature ?? 0.7,
      });
      return response.choices[0].message.content;
    } catch (err) {
      console.error('Chat Completion error:', err.message);
      throw err;
    }
  }

  /**
   * Summarize a chunk of messages
   */
  async extractMicroSummary(messages) {
    const prompt = `
      Nhiệm vụ: Tóm tắt đoạn hội thoại ngắn sau đây thành 1-2 câu súc tích. 
      Lưu ý: Chỉ trích xuất các thông tin quan trọng nhất, các sự kiện hoặc thông tin về người dùng.
      Hội thoại:
      ${messages.map(m => `${m.role === 'user' ? 'Người dùng' : 'Trợ lý'}: ${m.content}`).join('\n')}
      Trả về kết quả bằng tiếng Việt.
    `;
    
    return await this.generateChatCompletion([{ role: 'user', content: prompt }]);
  }

  /**
   * Analyzes if text is important and returns a score 0-1
   */
  async detectImportance(text) {
    const prompt = `
      Hãy phân tích nội dung sau và đưa ra điểm số từ 0.0 đến 1.0 về mức độ quan trọng/giá trị để lưu vào bộ nhớ dài hạn (Long-term Memory).
      Ví dụ: Tên, sở thích, thông tin cá nhân, các quyết định quan trọng nên có điểm cao. Các câu chào hỏi xã giao nên có điểm thấp.
      Trả về DUY NHẤT một con số.
      Nội dung: "${text}"
    `;
    
    const result = await this.generateChatCompletion([{ role: 'user', content: prompt }], { temperature: 0 });
    const score = parseFloat(result);
    return isNaN(score) ? 0.5 : score;
  }
}

export default new AIService();
