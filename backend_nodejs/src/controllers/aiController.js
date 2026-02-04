import {
  collectCompanyData,
  formatCompanyDataToText
} from '../services/stockAnalysisService.js';
import {
  splitText,
  generateEmbeddings
} from '../services/vectorService.js';
import {
  upsertVectors,
  describeIndexStats
} from '../services/pineconeService.js';
import {
  ragQuery,
  generateStockSummary
} from '../services/aiDialogService.js';
import prisma from '../utils/prismaClient.js';

// In-memory storage for collected data and processed vectors
const collectedDataCache = new Map();
const processedVectorsCache = new Map();

/**
 * Collect stock data
 */
export const collectStockData = async (req, res) => {
  try {
    const { symbol, stockSymbol } = req.body;
    const ticker = symbol || stockSymbol;

    if (!ticker) {
      return res.status(400).json({ error: 'Stock symbol is required' });
    }

    console.log(`Collecting data for ${ticker}...`);
    const companyData = await collectCompanyData(ticker);

    // Cache the collected data
    collectedDataCache.set(ticker.toUpperCase(), companyData);

    return res.status(201).json({
      success: true,
      message: 'Data collected successfully',
      data: companyData
    });
  } catch (error) {
    console.error('Collect stock data error:', error);
    return res.status(500).json({ error: error.message || 'Failed to collect stock data' });
  }
};

/**
 * Process data and generate embeddings
 */
export const processStockData = async (req, res) => {
  try {
    const { symbol, stockSymbol, companyData, chunkSize = 1000, overlap = 200 } = req.body;
    const ticker = symbol || stockSymbol;

    // Use provided companyData or retrieve from cache
    let data = companyData;
    if (!data && ticker) {
      data = collectedDataCache.get(ticker.toUpperCase());
    }

    if (!data) {
      return res.status(400).json({ error: 'Company data is required. Please collect data first.' });
    }

    console.log('Processing company data...');

    // 1. Convert data to text
    const dataText = formatCompanyDataToText(data);

    // 2. Split text
    const chunks = splitText(dataText, chunkSize, overlap);
    console.log(`Split into ${chunks.length} chunks`);

    // 3. Generate embeddings
    console.log('Generating embeddings...');
    const embeddings = await generateEmbeddings(chunks);

    // 4. Prepare vector data for upload
    const vectors = chunks.map((chunk, idx) => ({
      id: `${data.symbol}-${idx}-${Date.now()}`,
      values: embeddings[idx],
      metadata: {
        symbol: data.symbol,
        text: chunk,
        chunk_index: idx,
        timestamp: new Date().toISOString()
      }
    }));

    // Cache the processed vectors
    processedVectorsCache.set(data.symbol.toUpperCase(), vectors);

    return res.json({
      success: true,
      message: 'Data processed successfully',
      stats: {
        chunkCount: chunks.length,
        embeddingDim: embeddings[0]?.length || 0,
        totalVectors: vectors.length
      },
      chunksCount: chunks.length,
      vectors: vectors
    });
  } catch (error) {
    console.error('Process stock data error:', error);
    return res.status(500).json({ error: error.message || 'Failed to process stock data' });
  }
};

/**
 * Store vectors to Pinecone
 */
export const storeVectorsToPinecone = async (req, res) => {
  try {
    const { symbol, stockSymbol, vectors } = req.body;
    const ticker = symbol || stockSymbol;

    // Use provided vectors or retrieve from cache
    let vectorsToStore = vectors;
    if (!vectorsToStore && ticker) {
      vectorsToStore = processedVectorsCache.get(ticker.toUpperCase());
    }

    if (!vectorsToStore || !Array.isArray(vectorsToStore)) {
      return res.status(400).json({ error: 'Vectors array is required. Please process data first.' });
    }

    console.log(`Storing ${vectorsToStore.length} vectors to Pinecone...`);
    const result = await upsertVectors(vectorsToStore);

    // Get statistics
    const stats = await describeIndexStats();

    return res.json({
      success: true,
      message: 'Vectors stored successfully',
      vectorsStored: result.upserted_count || vectorsToStore.length,
      stats: stats,
      indexStats: stats
    });
  } catch (error) {
    console.error('Store vectors error:', error);
    return res.status(500).json({ error: error.message || 'Failed to store vectors' });
  }
};

/**
 * Get Pinecone index statistics
 */
export const getIndexStats = async (req, res) => {
  try {
    const stats = await describeIndexStats();
    return res.json(stats);
  } catch (error) {
    console.error('Get index stats error:', error);
    return res.status(500).json({ error: error.message || 'Failed to get index stats' });
  }
};

/**
 * Stock diagnosis - RAG conversation
 */
export const stockDiagnosis = async (req, res) => {
  try {
    const { symbol, stockSymbol, question, topK = 5 } = req.body;
    const ticker = symbol || stockSymbol;

    if (!question) {
      return res.status(400).json({ error: 'Question is required' });
    }

    console.log('Processing RAG query...');
    const result = await ragQuery(question, topK);

    return res.json({
      success: true,
      answer: result.answer,
      sources: result.sources
    });
  } catch (error) {
    console.error('Stock diagnosis error:', error);
    return res.status(500).json({ error: error.message || 'Failed to process diagnosis' });
  }
};

/**
 * Generate stock summary
 */
export const generateStockAnalysisSummary = async (req, res) => {
  try {
    const { symbol, stockSymbol, companyData } = req.body;
    const ticker = symbol || stockSymbol;

    if (!ticker || !companyData) {
      return res.status(400).json({ error: 'Symbol and company data are required' });
    }

    console.log(`Generating summary for ${ticker}...`);
    const dataText = formatCompanyDataToText(companyData);
    const summary = await generateStockSummary(ticker, dataText);

    return res.json({
      success: true,
      symbol: ticker,
      summary
    });
  } catch (error) {
    console.error('Generate summary error:', error);
    return res.status(500).json({ error: error.message || 'Failed to generate summary' });
  }
};

/**
 * Full analysis pipeline - One-step operation
 */
export const fullAnalysisPipeline = async (req, res) => {
  try {
    const { symbol, stockSymbol } = req.body;
    const ticker = symbol || stockSymbol;

    if (!ticker) {
      return res.status(400).json({ error: 'Stock symbol is required' });
    }

    console.log(`Starting full analysis pipeline for ${ticker}...`);

    // 1. Collect data
    const companyData = await collectCompanyData(ticker);

    // 2. Process data
    const dataText = formatCompanyDataToText(companyData);
    const chunks = splitText(dataText);
    const embeddings = await generateEmbeddings(chunks);

    // 3. Prepare vectors
    const vectors = chunks.map((chunk, idx) => ({
      id: `${ticker}-${idx}-${Date.now()}`,
      values: embeddings[idx],
      metadata: {
        symbol: ticker,
        text: chunk,
        chunk_index: idx
      }
    }));

    // 4. Store vectors
    await upsertVectors(vectors);

    // 5. Generate summary
    const summary = await generateStockSummary(ticker, dataText);

    const stats = await describeIndexStats();

    return res.json({
      success: true,
      message: 'Full analysis completed',
      symbol: ticker,
      stats: {
        chunkCount: chunks.length,
        vectorsStored: vectors.length
      },
      summary,
      indexStats: stats
    });
  } catch (error) {
    console.error('Full pipeline error:', error);
    return res.status(500).json({ error: error.message || 'Failed to run analysis pipeline' });
  }
};

/**
 * Process all stocks in batch - Process all stocks from stock_list table
 */
export const processAllStocks = async (req, res) => {
  try {
    console.log('Starting batch analysis for all stocks...');

    // 1. Query all stocks from StockList table
    const allStocks = await prisma.stockList.findMany({
      select: { symbol: true },
      distinct: ['symbol']
    });

    console.log(`Found ${allStocks.length} stocks to process`);

    const results = {
      total: allStocks.length,
      successful: 0,
      failed: 0,
      failedSymbols: [],
      startTime: new Date().toISOString(),
      vectorsStored: 0
    };

    // 2. Process each stock
    for (const stock of allStocks) {
      try {
        console.log(`Processing ${stock.symbol}...`);

        // Collect data
        const companyData = await collectCompanyData(stock.symbol);

        // Process data
        const dataText = formatCompanyDataToText(companyData);
        const chunks = splitText(dataText);
        const embeddings = await generateEmbeddings(chunks);

        // Prepare vectors
        const vectors = chunks.map((chunk, idx) => ({
          id: `${stock.symbol}-${idx}-${Date.now()}`,
          values: embeddings[idx],
          metadata: {
            symbol: stock.symbol,
            text: chunk,
            chunk_index: idx,
            timestamp: new Date().toISOString()
          }
        }));

        // Store vectors
        const storeResult = await upsertVectors(vectors);
        results.vectorsStored += storeResult.upserted_count || vectors.length;
        results.successful++;

        console.log(`✓ ${stock.symbol} processed successfully (${vectors.length} vectors stored)`);
      } catch (error) {
        results.failed++;
        results.failedSymbols.push({
          symbol: stock.symbol,
          error: error.message
        });
        console.error(`✗ Failed to process ${stock.symbol}:`, error.message);
      }
    }

    results.endTime = new Date().toISOString();

    // 3. Get final index statistics
    const stats = await describeIndexStats();

    return res.json({
      success: true,
      message: `Batch processing completed: ${results.successful}/${results.total} stocks processed`,
      data: results,
      indexStats: stats
    });
  } catch (error) {
    console.error('Batch analysis error:', error);
    return res.status(500).json({ error: error.message || 'Failed to run batch analysis' });
  }
};
