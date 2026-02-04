import * as bulkDataService from '../services/bulkDataService.js';
import * as bulkDataModel from '../models/bulkDataModel.js';
import { syncIncomeStatements } from '../services/incomeStatementService.js';

/**
 * Helper function to convert BigInt to string recursively
 */
const replaceBigInt = (obj) => {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === 'bigint') return obj.toString();
  if (Array.isArray(obj)) {
    return obj.map(item => replaceBigInt(item));
  }
  if (typeof obj === 'object') {
    const converted = {};
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        converted[key] = replaceBigInt(obj[key]);
      }
    }
    return converted;
  }
  return obj;
};

/**
 * =================================================================
 * SYNC CONTROLLERS - Each syncs data directly from FMP API to DB
 * =================================================================
 */

/**
 * Sync stock list from FMP /stock-list endpoint -> stock_list table
 * POST /api/bulk-data/sync/stock-list
 */
export const syncStockListController = async (req, res) => {
  try {
    console.log('Starting stock list sync...');
    const result = await bulkDataService.syncStockList();

    return res.json({
      success: true,
      message: 'Stock list synced successfully',
      data: result
    });
  } catch (error) {
    console.error('Sync stock list error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to sync stock list'
    });
  }
};

/**
 * Sync stock profiles from FMP /profile endpoint -> stock_profiles table
 * Automatically fetches symbols from stock_list table
 * POST /api/bulk-data/sync/profiles
 */
export const syncProfilesController = async (req, res) => {
  try {
    console.log('Starting profiles sync from stock_list table...');
    const result = await bulkDataService.syncStockProfiles();

    return res.json({
      success: true,
      message: 'Stock profiles synced successfully',
      data: result
    });
  } catch (error) {
    console.error('Sync profiles error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to sync profiles'
    });
  }
};

/**
 * Sync stock quotes from FMP /stable/quote endpoint -> stock_quotes table
 * Automatically fetches all symbols from stock_list table
 * POST /api/bulk-data/sync/quotes
 */
export const syncQuotesController = async (req, res) => {
  try {
    console.log('Starting quotes sync from stock_list table...');
    const result = await bulkDataService.syncStockQuotes();

    return res.json({
      success: true,
      message: 'Stock quotes synced successfully',
      data: result
    });
  } catch (error) {
    console.error('Sync quotes error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to sync quotes'
    });
  }
};

/**
 * Sync stock key metrics from FMP /stable/key-metrics-ttm endpoint -> stock_key_metrics table
 * Automatically fetches all symbols from stock_list table
 * POST /api/bulk-data/sync/key-metrics
 */
export const syncKeyMetricsController = async (req, res) => {
  try {
    console.log('Starting key metrics sync from stock_list table...');
    const result = await bulkDataService.syncStockKeyMetrics();

    return res.json({
      success: true,
      message: 'Stock key metrics synced successfully',
      data: result
    });
  } catch (error) {
    console.error('Sync key metrics error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to sync key metrics'
    });
  }
};

/**
 * Sync stock financial ratios from FMP /financial-ratios endpoint -> stock_ratios table
 * Automatically fetches symbols from stock_list table
 * POST /api/bulk-data/sync/ratios
 */
export const syncRatiosController = async (req, res) => {
  try {
    console.log('Starting financial ratios sync from stock_list table...');
    const result = await bulkDataService.syncStockRatios();

    return res.json({
      success: true,
      message: 'Stock financial ratios synced successfully',
      data: result
    });
  } catch (error) {
    console.error('Sync ratios error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to sync ratios'
    });
  }
};

/**
 * ==================================================================
 * QUERY CONTROLLERS - All use JOIN to combine data from multiple tables
 * ==================================================================
 */

/**
 * Get all stocks with details (JOIN: stock_list + stock_profiles + stock_quotes + stock_key_metrics)
 * GET /api/bulk-data/stocks?skip=0&take=100&search=AAPL
 */
export const getAllStocksController = async (req, res) => {
  try {
    const { skip = 0, take = 100, search = '' } = req.query;

    const result = await bulkDataModel.getAllStocksWithDetails(
      parseInt(skip),
      parseInt(take),
      search
    );

    // Serialize BigInt fields
    const serializedResults = result.results.map(stock => {
      const keyMetric = stock.keyMetrics?.[0];
      return {
        symbol: stock.symbol,
        name: stock.quote?.name,
        price: stock.quote?.price,
        exchange: stock.quote?.exchange,
        exchangeShortName: stock.quote?.exchangeShortName,
        companyName: stock.companyName || stock.profile?.companyName,
        // From profile table
        ceo: stock.profile?.ceo,
        sector: stock.profile?.sector,
        industry: stock.profile?.industry,
        website: stock.profile?.website,
        country: stock.profile?.country,
        // From quote table
        change: stock.quote?.change,
        changesPercentage: stock.quote?.changesPercentage,
        volume: stock.quote?.volume ? stock.quote.volume.toString() : null,
        marketCap: stock.quote?.marketCap ? stock.quote.marketCap.toString() : null,
        avgVolume: stock.quote?.avgVolume ? stock.quote.avgVolume.toString() : null,
        sharesOutstanding: stock.quote?.sharesOutstanding ? stock.quote.sharesOutstanding.toString() : null,
        dayLow: stock.quote?.dayLow,
        dayHigh: stock.quote?.dayHigh,
        pe: stock.quote?.pe,
        timestamp: stock.quote?.timestamp ? stock.quote.timestamp.toString() : null,
        // From key metrics table (most recent)
        peRatio: keyMetric?.peRatio,
        pbRatio: keyMetric?.pbRatio,
        dividendYield: keyMetric?.dividendYield,
        debtToEquity: keyMetric?.debtToEquity,
        // Serialize BigInt fields from key metrics
        marketCapMetrics: keyMetric?.marketCap ? keyMetric.marketCap.toString() : null,
        enterpriseValue: keyMetric?.enterpriseValue ? keyMetric.enterpriseValue.toString() : null,
        workingCapital: keyMetric?.workingCapital ? keyMetric.workingCapital.toString() : null
      };
    });

    // Convert any remaining BigInt values in the response
    const responseData = {
      success: true,
      data: {
        results: serializedResults,
        total: result.total,
        skip: result.skip,
        take: result.take
      }
    };

    return res.json(replaceBigInt(responseData));
  } catch (error) {
    console.error('Get all stocks error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to get stocks'
    });
  }
};

/**
 * Get single stock with all details
 * GET /api/bulk-data/stocks/:symbol
 */
export const getStockController = async (req, res) => {
  try {
    const { symbol } = req.params;

    const stock = await bulkDataModel.getStockBySymbol(symbol);

    if (!stock) {
      return res.status(404).json({
        success: false,
        error: `Stock ${symbol} not found`
      });
    }

    // Serialize BigInt fields
    const serializedStock = {
      symbol: stock.symbol,
      name: stock.name,
      price: stock.price,
      exchange: stock.exchange,
      exchangeShortName: stock.exchangeShortName,
      type: stock.type,
      profile: stock.profile,
      quote: stock.quote ? {
        ...stock.quote,
        marketCap: stock.quote.marketCap ? stock.quote.marketCap.toString() : null,
        volume: stock.quote.volume ? stock.quote.volume.toString() : null,
        avgVolume: stock.quote.avgVolume ? stock.quote.avgVolume.toString() : null,
        sharesOutstanding: stock.quote.sharesOutstanding ? stock.quote.sharesOutstanding.toString() : null,
        timestamp: stock.quote.timestamp ? stock.quote.timestamp.toString() : null
      } : null,
      keyMetrics: stock.keyMetrics?.map(km => ({
        ...km,
        marketCap: km.marketCap ? km.marketCap.toString() : null,
        enterpriseValue: km.enterpriseValue ? km.enterpriseValue.toString() : null,
        workingCapital: km.workingCapital ? km.workingCapital.toString() : null,
        tangibleAssetValue: km.tangibleAssetValue ? km.tangibleAssetValue.toString() : null,
        netCurrentAssetValue: km.netCurrentAssetValue ? km.netCurrentAssetValue.toString() : null,
        investedCapital: km.investedCapital ? km.investedCapital.toString() : null,
        averageReceivables: km.averageReceivables ? km.averageReceivables.toString() : null,
        averagePayables: km.averagePayables ? km.averagePayables.toString() : null,
        averageInventory: km.averageInventory ? km.averageInventory.toString() : null
      }))
    };

    return res.json({
      success: true,
      data: serializedStock
    });
  } catch (error) {
    console.error('Get stock error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to get stock'
    });
  }
};

/**
 * Get stocks by exchange
 * GET /api/bulk-data/exchange/:exchange
 */
export const getStocksByExchangeController = async (req, res) => {
  try {
    const { exchange } = req.params;

    const stocks = await bulkDataModel.getStocksByExchange(exchange);

    const serializedStocks = stocks.map(stock => ({
      symbol: stock.symbol,
      name: stock.name,
      sector: stock.profile?.sector,
      price: stock.quote?.price,
      marketCap: stock.quote?.marketCap ? stock.quote.marketCap.toString() : null
    }));

    return res.json({
      success: true,
      data: {
        exchange,
        count: serializedStocks.length,
        results: serializedStocks
      }
    });
  } catch (error) {
    console.error('Get stocks by exchange error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to get stocks'
    });
  }
};

/**
 * Get stocks by sector
 * GET /api/bulk-data/sector/:sector
 */
export const getStocksBySectorController = async (req, res) => {
  try {
    const { sector } = req.params;

    const stocks = await bulkDataModel.getStocksBySector(sector);

    const serializedStocks = stocks.map(stock => ({
      symbol: stock.symbol,
      name: stock.name,
      industry: stock.profile?.industry,
      price: stock.quote?.price,
      marketCap: stock.quote?.marketCap ? stock.quote.marketCap.toString() : null
    }));

    return res.json({
      success: true,
      data: {
        sector,
        count: serializedStocks.length,
        results: serializedStocks
      }
    });
  } catch (error) {
    console.error('Get stocks by sector error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to get stocks'
    });
  }
};

/**
 * Get stock statistics
 * GET /api/bulk-data/stats
 */
export const getStockStatsController = async (req, res) => {
  try {
    const stats = await bulkDataModel.getStockStats();

    return res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get stock stats error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to get stats'
    });
  }
};

/**
 * Get top stocks by sector
 * GET /api/bulk-data/top-by-sector/:sector?limit=10
 */
export const getTopStocksBySectorController = async (req, res) => {
  try {
    const { sector } = req.params;
    const { limit = 10 } = req.query;

    const stocks = await bulkDataModel.getTopStocksBySector(sector, parseInt(limit));

    const serializedStocks = stocks.map(stock => ({
      symbol: stock.symbol,
      name: stock.name,
      companyName: stock.profile?.companyName,
      price: stock.quote?.price,
      marketCap: stock.quote?.marketCap ? stock.quote.marketCap.toString() : null,
      pe: stock.quote?.pe
    }));

    return res.json({
      success: true,
      data: {
        sector,
        count: serializedStocks.length,
        results: serializedStocks
      }
    });
  } catch (error) {
    console.error('Get top stocks error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to get top stocks'
    });
  }
};

/**
 * Sync income statements from FMP /income-statement endpoint -> stock_income_statements table
 * POST /api/bulk-data/sync/income-statements
 * Auto-fetches all symbols from stock_list table
 */
export const syncIncomeStatementsController = async (req, res) => {
  try {
    console.log('Starting income statements sync from stock_list table...');
    const result = await syncIncomeStatements();

    return res.json({
      success: true,
      message: 'Income statements synced successfully',
      data: result
    });
  } catch (error) {
    console.error('Sync income statements error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to sync income statements'
    });
  }
};
