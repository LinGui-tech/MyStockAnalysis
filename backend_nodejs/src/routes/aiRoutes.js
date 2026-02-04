import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import * as aiController from '../controllers/aiController.js';

const router = express.Router();

// 所有路由都需要认证
router.use(authMiddleware);

// 数据采集 - 从FMP获取原始数据
router.post('/collect', aiController.collectStockData);

// 数据处理 - 文本分割和embedding生成
router.post('/process', aiController.processStockData);

// 向量存储 - 上传到Pinecone
router.post('/store', aiController.storeVectorsToPinecone);

// 获取索引统计
router.get('/stats', aiController.getIndexStats);

// 个股诊断 - RAG查询
router.post('/diagnosis', aiController.stockDiagnosis);

// 生成股票总结
router.post('/summary', aiController.generateStockAnalysisSummary);

// 完整流程 - 一键分析
router.post('/analyze', aiController.fullAnalysisPipeline);

// 批量处理 - 处理所有股票
router.post('/process-all', aiController.processAllStocks);

export default router;
