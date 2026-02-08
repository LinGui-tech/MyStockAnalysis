import prisma from '../utils/prismaClient.js';

/**
 * Model layer for bulk data operations with multi-table JOIN queries
 */

/**
 * Get all stocks with JOIN query across multiple tables
 * Joins: stock_list + stock_profiles + stock_quotes + stock_key_metrics
 */
export const getAllStocksWithDetails = async (skip = 0, take = 100, search = '') => {
  // Build the where clause - exclude records where quote doesn't exist
  let where = {
    quote: {
      isNot: null  // Only include stocks that have quotes
    }
  };

  if (search) {
    where = {
      AND: [
        { quote: { isNot: null } },  // Must have a quote
        {
          OR: [
            { symbol: { contains: search, mode: 'insensitive' } },
            { companyName: { contains: search, mode: 'insensitive' } },
            { profile: { sector: { contains: search, mode: 'insensitive' } } },
            { profile: { industry: { contains: search, mode: 'insensitive' } } },
            { quote: { name: { contains: search, mode: 'insensitive' } } }
          ]
        }
      ]
    };
  }

  const [stocks, total] = await Promise.all([
    prisma.stockList.findMany({
      where,
      skip,
      take,
      include: {
        profile: true,
        quote: true,
        keyMetrics: {
          take: 1,
          orderBy: { date: 'desc' }
        }
      },
      orderBy: { symbol: 'asc' }
    }),
    prisma.stockList.count({ where })
  ]);

  return {
    results: stocks,
    total,
    skip,
    take
  };
};

/**
 * Get stocks by exchange with JOIN
 */
export const getStocksByExchange = async (exchange) => {
  return await prisma.stockList.findMany({
    where: { exchange },
    include: {
      profile: true,
      quote: true,
      keyMetrics: {
        take: 1,
        orderBy: { date: 'desc' }
      }
    },
    orderBy: { symbol: 'asc' }
  });
};

/**
 * Get stocks by sector with JOIN
 */
export const getStocksBySector = async (sector) => {
  return await prisma.stockList.findMany({
    where: {
      profile: { sector }
    },
    include: {
      profile: true,
      quote: true,
      keyMetrics: {
        take: 1,
        orderBy: { date: 'desc' }
      }
    },
    orderBy: { symbol: 'asc' }
  });
};

/**
 * Get single stock with all details
 */
export const getStockBySymbol = async (symbol) => {
  return await prisma.stockList.findUnique({
    where: { symbol },
    include: {
      profile: true,
      quote: true,
      keyMetrics: {
        take: 5,
        orderBy: { date: 'desc' }
      }
    }
  });
};

/**
 * Get stock statistics by sector
 */
export const getStockStats = async () => {
  // Get total count
  const total = await prisma.stockList.count();

  // Get gainers and losers count from stock_quotes
  const gainers = await prisma.stockQuote.count({
    where: {
      change: { gt: 0 }
    }
  });

  const losers = await prisma.stockQuote.count({
    where: {
      change: { lt: 0 }
    }
  });

  // Get stats by sector
  const bySector = await prisma.stockProfile.groupBy({
    by: ['sector'],
    _count: { symbol: true },
    where: {
      sector: { not: null }
    },
    orderBy: {
      _count: { symbol: 'desc' }
    }
  });

  return {
    total,
    gainers,
    losers,
    neutral: total - gainers - losers,
    bySector: bySector.map(item => ({
      sector: item.sector,
      count: item._count.symbol
    }))
  };
};

/**
 * Get top stocks by market cap in a sector
 */
export const getTopStocksBySector = async (sector, limit = 10) => {
  return await prisma.stockList.findMany({
    where: {
      profile: { sector }
    },
    include: {
      profile: true,
      quote: true
    },
    orderBy: {
      quote: { marketCap: 'desc' }
    },
    take: limit
  });
};
