import express from 'express';
import {
  syncStockListController,
  syncProfilesController,
  syncIncomeStatementsController,
  syncQuotesController,
  syncKeyMetricsController,
  syncRatiosController,
  getAllStocksController,
  getStockController,
  getStocksByExchangeController,
  getStocksBySectorController,
  getStockStatsController,
  getTopStocksBySectorController
} from '../controllers/bulkDataController.js';

const router = express.Router();

/**
 * =============== SYNC ENDPOINTS ===============
 * Each endpoint syncs data directly from FMP API to corresponding table
 */

/**
 * Sync stock list from FMP /stock-list endpoint -> stock_list table
 * POST /api/bulk-data/sync/stock-list
 */
router.post('/sync/stock-list', syncStockListController);

/**
 * Sync stock profiles from FMP /profile endpoint -> stock_profiles table
 * Automatically fetches all symbols from stock_list table
 * POST /api/bulk-data/sync/profiles
 */
router.post('/sync/profiles', syncProfilesController);

/**
 * Sync income statements from FMP /income-statement endpoint -> stock_income_statements table
 * Automatically fetches all symbols from stock_list table
 * POST /api/bulk-data/sync/income-statements
 */
router.post('/sync/income-statements', syncIncomeStatementsController);

/**
 * Sync stock quotes from FMP /quote endpoint -> stock_quotes table
 * POST /api/bulk-data/sync/quotes
 * Body: { symbols: ["AAPL", "GOOGL", ...] }
 */
router.post('/sync/quotes', syncQuotesController);

/**
 * Sync stock key metrics from FMP /key-metrics endpoint -> stock_key_metrics table
 * POST /api/bulk-data/sync/key-metrics
 * Body: { symbols: ["AAPL", "GOOGL", ...] }
 */
router.post('/sync/key-metrics', syncKeyMetricsController);

/**
 * Sync stock financial ratios from FMP /financial-ratios endpoint -> stock_ratios table
 * Automatically fetches all symbols from stock_list table
 * POST /api/bulk-data/sync/ratios
 */
router.post('/sync/ratios', syncRatiosController);

/**
 * =============== QUERY ENDPOINTS ===============
 * All queries use JOIN to combine data from multiple tables
 */

/**
 * Get all stocks with details (JOIN: stock_list + stock_profiles + stock_quotes + stock_key_metrics)
 * GET /api/bulk-data/stocks?skip=0&take=100&search=AAPL
 */
router.get('/stocks', getAllStocksController);

/**
 * Get single stock with all details (JOIN all related tables)
 * GET /api/bulk-data/stocks/:symbol
 */
router.get('/stocks/:symbol', getStockController);

/**
 * Get stock statistics by sector
 * GET /api/bulk-data/stats
 */
router.get('/stats', getStockStatsController);

/**
 * Get stocks by exchange (JOIN with profiles and quotes)
 * GET /api/bulk-data/exchange/:exchange
 */
router.get('/exchange/:exchange', getStocksByExchangeController);

/**
 * Get stocks by sector (JOIN with profiles and quotes)
 * GET /api/bulk-data/sector/:sector
 */
router.get('/sector/:sector', getStocksBySectorController);

/**
 * Get top stocks by market cap in a sector (JOIN with profiles and quotes)
 * GET /api/bulk-data/top-by-sector/:sector?limit=10
 */
router.get('/top-by-sector/:sector', getTopStocksBySectorController);

export default router;

