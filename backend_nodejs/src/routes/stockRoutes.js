import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import * as stockController from '../controllers/stockController.js';

const router = express.Router();

// Public routes - specific paths MUST come before :stockId parameter routes
router.get('/list', stockController.getStockList);
router.get('/search', stockController.searchStocks);
router.get('/import/logs', stockController.getImportLogs);
// Dynamic routes must come last
router.get('/:stockId', stockController.getStockDetail);
router.get('/:stockId/prices', stockController.getStockPrices);

// Protected routes (admin only - in production, add role validation)
router.use(authMiddleware);
router.post('/', stockController.createStock);
router.post('/:stockId/prices', stockController.addStockPrice);

export default router;
