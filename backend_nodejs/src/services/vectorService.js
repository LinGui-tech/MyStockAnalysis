import fetch from 'node-fetch';

const OPENAI_API_BASE_URL = process.env.OPENAI_API_BASE_URL || 'https://api.openai.com/v1';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

/**
 * Text splitting service - using recursive splitting algorithm
 */
export const splitText = (text, chunkSize = 1000, overlap = 200) => {
  if (!text || text.length === 0) return [];
  
  const chunks = [];
  let start = 0;
  
  while (start < text.length) {
    let end = start + chunkSize;
    
    // If not the last chunk, try to split at end of sentence
    if (end < text.length) {
      const lastPeriod = text.lastIndexOf('.', end);
      const lastNewline = text.lastIndexOf('\n', end);
      const splitPoint = Math.max(lastPeriod, lastNewline);
      
      if (splitPoint > start + chunkSize * 0.5) {
        end = splitPoint + 1;
      }
    }
    
    const chunk = text.substring(start, end).trim();
    if (chunk.length > 0) {
      chunks.push(chunk);
    }
    
    start = end - overlap;
  }
  
  return chunks;
};

/**
 * Call OpenAI Embedding API to convert text to vectors
 */
export const generateEmbedding = async (text) => {
  try {
    const response = await fetch(`${OPENAI_API_BASE_URL}/embeddings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'text-embedding-3-small',
        input: text
      })
    });
    
    if (!response.ok) {
      throw new Error(`Embedding API error: ${response.statusText}`);
    }
    
    const data = await response.json();
    return data.data[0].embedding;
  } catch (error) {
    console.error('Generate embedding error:', error);
    throw error;
  }
};

/**
 * Batch generate embeddings
 */
export const generateEmbeddings = async (texts, batchSize = 10) => {
  const embeddings = [];
  
  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    
    try {
      const response = await fetch(`${OPENAI_API_BASE_URL}/embeddings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'text-embedding-3-small',
          input: batch
        })
      });
      
      if (!response.ok) {
        throw new Error(`Batch embedding error: ${response.statusText}`);
      }
      
      const data = await response.json();
      embeddings.push(...data.data.map(item => item.embedding));
      
      // Prevent API rate limiting
      if (i + batchSize < texts.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    } catch (error) {
      console.error('Batch embedding error:', error);
      throw error;
    }
  }
  
  return embeddings;
};
