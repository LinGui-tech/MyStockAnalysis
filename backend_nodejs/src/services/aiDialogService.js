import fetch from 'node-fetch';
import { queryVectors } from './pineconeService.js';
import { generateEmbedding } from './vectorService.js';

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_API_BASE_URL = process.env.OPENAI_API_BASE_URL || 'https://api.openai.com/v1';
const OPENAI_CHAT_COMPLETION_URL = `${OPENAI_API_BASE_URL}/chat/completions`;

/**
 * Perform RAG query - retrieve relevant text + call OpenAI
 */
export const ragQuery = async (question, topK = 5) => {
  try {
    // 1. Vectorize the question
    console.log('Embedding question...');
    const questionEmbedding = await generateEmbedding(question);
    console.log('questionEmbedding:', questionEmbedding); 

    // 2. Retrieve relevant text from Pinecone
    console.log('Querying Pinecone...');
    const relevantChunks = await queryVectors(questionEmbedding, topK);
    
    console.log('Relevant chunks:', relevantChunks);

    if (relevantChunks.length === 0) {
      return {
        answer: 'Sorry, I could not find relevant information in the database. Please ensure that data for the corresponding stock has been uploaded.',
        sources: []
      };
    }
    
    // 3. Build context
    const context = relevantChunks
      .map((chunk, idx) => `[Reference${idx + 1}]\n${chunk.metadata?.text || chunk.id}`)
      .join('\n\n');
    console.log('Context for OpenAI:', context);

    // 4. Call OpenAI for response
    console.log('Calling OpenAI...');
    const answer = await callOpenAI(question, context);
    
    return {
      answer,
      sources: relevantChunks.map(chunk => ({
        text: chunk.metadata?.text?.substring(0, 200) || chunk.id,
        score: chunk.score
      }))
    };
  } catch (error) {
    console.error('RAG query error:', error);
    throw error;
  }
};

/**
 * Call OpenAI API to get answer
 */
export const callOpenAI = async (question, context) => {
  try {
    const systemPrompt = `You are a professional stock analyst. You need to answer questions about specific stocks based on provided financial data and information.
Please use clear and accurate language for analysis and cite relevant data.
If there is insufficient information to answer the question, please state so explicitly.`;

    const userMessage = `Based on the following information, please answer my question:

【Reference Materials】
${context}

【My Question】
${question}

Please provide detailed analysis and recommendations.`;

    const response = await fetch(OPENAI_CHAT_COMPLETION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: userMessage
          }
        ],
        temperature: 0.7,
        max_tokens: 1000
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`OpenAI API error: ${error.error?.message}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || 'Unable to get response';
  } catch (error) {
    console.error('Call OpenAI error:', error);
    throw error;
  }
};

/**
 * Multi-turn conversation (maintains conversation history)
 */
export const multiTurnConversation = async (messages) => {
  try {
    const response = await fetch(OPENAI_CHAT_COMPLETION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: messages,
        temperature: 0.7,
        max_tokens: 1000
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`OpenAI API error: ${error.error?.message}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || 'Unable to get response';
  } catch (error) {
    console.error('Multi-turn conversation error:', error);
    throw error;
  }
};

/**
 * Generate stock analysis summary
 */
export const generateStockSummary = async (symbol, companyDataText) => {
  try {
    const response = await fetch(OPENAI_CHAT_COMPLETION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a professional stock analyst. Please generate a concise but comprehensive stock analysis summary based on the provided financial data.'
          },
          {
            role: 'user',
            content: `Please generate an analysis summary for stock ${symbol}, including major strengths, risks, and investment recommendations.

Data:
${companyDataText}`
          }
        ],
        temperature: 0.7,
        max_tokens: 1500
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`OpenAI API error: ${error.error?.message}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || 'Unable to generate summary';
  } catch (error) {
    console.error('Generate summary error:', error);
    throw error;
  }
};
