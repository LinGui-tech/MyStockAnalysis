import prisma from '../utils/prismaClient.js';

export const getStockList = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const where = search
      ? {
          OR: [
            { symbol: { contains: search, mode: 'insensitive' } },
            { name: { contains: search, mode: 'insensitive' } },
            { sector: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};

    const stocks = await prisma.stock.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { symbol: 'asc' },
    });

    const total = await prisma.stock.count({ where });

    return res.json({
      data: stocks,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error('Get stock list error:', error);
    return res.status(500).json({ error: 'Failed to get stock list' });
  }
};

export const getStockDetail = async (req, res) => {
  try {
    const { stockId } = req.params;

    const stock = await prisma.stock.findUnique({
      where: { id: parseInt(stockId) },
      include: {
        prices: {
          orderBy: { date: 'desc' },
          take: 60,
        },
      },
    });

    if (!stock) {
      return res.status(404).json({ error: 'Stock not found' });
    }

    return res.json(stock);
  } catch (error) {
    console.error('Get stock detail error:', error);
    return res.status(500).json({ error: 'Failed to get stock detail' });
  }
};

export const getStockPrices = async (req, res) => {
  try {
    const { stockId } = req.params;
    const { startDate, endDate, limit = 100 } = req.query;

    const where = { stockId: parseInt(stockId) };

    if (startDate || endDate) {
      where.date = {};
      if (startDate) {
        where.date.gte = new Date(startDate);
      }
      if (endDate) {
        where.date.lte = new Date(endDate);
      }
    }

    const prices = await prisma.stockPrice.findMany({
      where,
      orderBy: { date: 'desc' },
      take: parseInt(limit),
    });

    return res.json(prices);
  } catch (error) {
    console.error('Get stock prices error:', error);
    return res.status(500).json({ error: 'Failed to get stock prices' });
  }
};

export const searchStocks = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters' });
    }

    const stocks = await prisma.stock.findMany({
      where: {
        OR: [
          { symbol: { contains: q, mode: 'insensitive' } },
          { name: { contains: q, mode: 'insensitive' } },
        ],
      },
      take: 10,
    });

    return res.json(stocks);
  } catch (error) {
    console.error('Search stocks error:', error);
    return res.status(500).json({ error: 'Failed to search stocks' });
  }
};

export const createStock = async (req, res) => {
  try {
    const { symbol, name, exchange, sector, industry, description } = req.body;

    if (!symbol || !name || !exchange) {
      return res.status(400).json({ error: 'Symbol, name, and exchange are required' });
    }

    const stock = await prisma.stock.create({
      data: {
        symbol: symbol.toUpperCase(),
        name,
        exchange,
        sector: sector || null,
        industry: industry || null,
        description: description || null,
      },
    });

    return res.status(201).json(stock);
  } catch (error) {
    console.error('Create stock error:', error);
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Stock symbol already exists' });
    }
    return res.status(500).json({ error: 'Failed to create stock' });
  }
};

export const addStockPrice = async (req, res) => {
  try {
    const { stockId } = req.params;
    const { date, openPrice, highPrice, lowPrice, closePrice, volume, ...technicalIndicators } = req.body;

    if (!date || !openPrice || !highPrice || !lowPrice || !closePrice || !volume) {
      return res.status(400).json({ error: 'Date, prices, and volume are required' });
    }

    const stockPrice = await prisma.stockPrice.create({
      data: {
        stockId: parseInt(stockId),
        date: new Date(date),
        openPrice: parseFloat(openPrice),
        highPrice: parseFloat(highPrice),
        lowPrice: parseFloat(lowPrice),
        closePrice: parseFloat(closePrice),
        volume: BigInt(volume),
        ma5: technicalIndicators.ma5 ? parseFloat(technicalIndicators.ma5) : null,
        ma10: technicalIndicators.ma10 ? parseFloat(technicalIndicators.ma10) : null,
        ma20: technicalIndicators.ma20 ? parseFloat(technicalIndicators.ma20) : null,
        ma50: technicalIndicators.ma50 ? parseFloat(technicalIndicators.ma50) : null,
        ema12: technicalIndicators.ema12 ? parseFloat(technicalIndicators.ema12) : null,
        ema26: technicalIndicators.ema26 ? parseFloat(technicalIndicators.ema26) : null,
        macd: technicalIndicators.macd ? parseFloat(technicalIndicators.macd) : null,
        macdSignal: technicalIndicators.macdSignal ? parseFloat(technicalIndicators.macdSignal) : null,
        macdHistogram: technicalIndicators.macdHistogram ? parseFloat(technicalIndicators.macdHistogram) : null,
        rsi: technicalIndicators.rsi ? parseFloat(technicalIndicators.rsi) : null,
      },
    });

    return res.status(201).json(stockPrice);
  } catch (error) {
    console.error('Add stock price error:', error);
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Price data for this date already exists' });
    }
    return res.status(500).json({ error: 'Failed to add stock price' });
  }
};

export const getImportLogs = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // In a real application, you would have an ImportLog table
    // For now, we'll return sample data
    const logs = [
      {
        id: 1,
        status: 'completed',
        recordsImported: 1000,
        recordsFailed: 5,
        importedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        importedBy: 'admin',
      },
      {
        id: 2,
        status: 'completed',
        recordsImported: 800,
        recordsFailed: 2,
        importedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        importedBy: 'admin',
      },
      {
        id: 3,
        status: 'in_progress',
        recordsImported: 500,
        recordsFailed: 0,
        importedAt: new Date(),
        importedBy: 'admin',
      },
    ];

    const total = logs.length;
    const paginatedLogs = logs.slice(skip, skip + limitNum);

    return res.json({
      data: paginatedLogs,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error('Get import logs error:', error);
    return res.status(500).json({ error: 'Failed to get import logs' });
  }
};
