import fetch from 'node-fetch';

const PINECONE_HOST = process.env.PINECONE_HOST;
const PINECONE_API_KEY = process.env.PINECONE_API_KEY;

/**
 * 上传向量到Pinecone
 */
export const upsertVectors = async (vectors) => {
  try {
    console.log(`Upserting ${vectors.length} vectors to Pinecone at ${PINECONE_HOST}`);
    
    const response = await fetch(
      `${PINECONE_HOST}/vectors/upsert?namespace=stocks`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': PINECONE_API_KEY
        },
        body: JSON.stringify({
          vectors: vectors,
          namespace: 'stocks'
        })
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Pinecone error: ${response.status} ${response.statusText}`, errorText);
      throw new Error(`Upsert error: ${response.statusText} - ${errorText}`);
    }

    const text = await response.text();
    if (!text) {
      console.log('Vectors upserted successfully (empty response)');
      return { upserted_count: vectors.length };
    }

    const data = JSON.parse(text);
    console.log('Vectors upserted:', data);
    return data;
  } catch (error) {
    console.error('Upsert vectors error:', error);
    throw error;
  }
};

/**
 * 向量搜索 - 获取最相关的文本块
 */
export const queryVectors = async (embedding, topK = 5) => {
  try {
    const response = await fetch(
      `${PINECONE_HOST}/query?namespace=stocks`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': PINECONE_API_KEY
        },
        body: JSON.stringify({
          vector: embedding,
          topK: topK,
          namespace: 'stocks',
          includeMetadata: true
        })
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Pinecone query error: ${response.status} ${response.statusText}`, errorText);
      throw new Error(`Query error: ${response.statusText} - ${errorText}`);
    }

    const text = await response.text();
    if (!text) {
      console.log('Empty query response from Pinecone');
      return [];
    }

    const data = JSON.parse(text);
    return data.matches || [];
  } catch (error) {
    console.error('Query vectors error:', error);
    throw error;
  }
};

/**
 * 删除命名空间中的所有向量
 */
export const deleteNamespace = async () => {
  try {
    const response = await fetch(
      `${PINECONE_HOST}/vectors/delete?deleteAll=true&namespace=stocks`,
      {
        method: 'DELETE',
        headers: {
          'api-key': PINECONE_API_KEY
        }
      }
    );

    if (!response.ok) {
      throw new Error(`Delete error: ${response.statusText}`);
    }

    console.log('Namespace deleted');
    return { success: true };
  } catch (error) {
    console.error('Delete namespace error:', error);
    throw error;
  }
};

/**
 * 获取索引统计信息
 */
export const describeIndexStats = async () => {
  try {
    const response = await fetch(
      `${PINECONE_HOST}/describe_index_stats?namespace=stocks`,
      {
        method: 'GET',
        headers: {
          'api-key': PINECONE_API_KEY
        }
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Pinecone stats error: ${response.status} ${response.statusText}`, errorText);
      throw new Error(`Describe error: ${response.statusText} - ${errorText}`);
    }

    const text = await response.text();
    if (!text) {
      console.log('Empty stats response from Pinecone');
      return { namespaces: { stocks: { vectorCount: 0 } } };
    }

    const data = JSON.parse(text);
    return data;
  } catch (error) {
    console.error('Describe index stats error:', error);
    throw error;
  }
};
