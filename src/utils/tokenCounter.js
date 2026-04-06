/**
 * Estimates the token count based on whitespace-separated words.
 * Heuristic: tokens = words * 1.3
 * @param {string} text 
 * @returns {number}
 */
export function estimateTokens(text) {
  if (!text) return 0;
  
  // Treat multiple whitespaces as one and strip leading/trailing spaces
  const cleanText = text.trim();
  if (cleanText === '') return 0;
  
  const wordsCount = cleanText.split(/\s+/).length;
  
  return Math.ceil(wordsCount * 1.3);
}

/**
 * Returns total tokens used across an array of messages
 * @param {Array<{content: string}>} messages 
 * @returns {number}
 */
export function totalTokens(messages) {
  return messages.reduce((total, msg) => total + estimateTokens(msg.content), 0);
}
