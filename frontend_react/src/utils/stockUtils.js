// Format stock data from backend API response
export const formatStockData = (stockData) => {
  if (!Array.isArray(stockData)) {
    return [];
  }

  return stockData.map(stock => {
    // Handle stock_quotes data structure from backend
    const price = stock.currentPrice !== undefined ? stock.currentPrice : (stock.price || 0);
    const change = stock.change !== undefined ? stock.change : (stock.price_change || 0);
    const changePercent = stock.changesPercentage !== undefined ? stock.changesPercentage : (stock.price_change_percent || 0);
    const volume = stock.volume ? (typeof stock.volume === 'string' ? parseInt(stock.volume) : stock.volume) : 0;
    const marketCap = stock.marketCap ? (typeof stock.marketCap === 'string' ? parseInt(stock.marketCap) : stock.marketCap) : null;
    
    return {
      symbol: stock.symbol,
      name: stock.name || stock.companyName || 'N/A',
      price: price || 0,
      change: change,
      changePercent: changePercent,
      volume: volume,
      marketCap: marketCap,
      sector: stock.sector || 'Unknown',
      industry: stock.industry || 'Unknown',
      exchange: stock.exchange || 'N/A',
      peRatio: stock.peRatio || stock.pe || null,
      pbRatio: stock.pbRatio || null,
      dividendYield: stock.dividendYield || null,
      debtToEquity: stock.debtToEquity || null,
      beta: stock.beta || 1.0,
      country: stock.country || 'US',
      dayLow: stock.dayLow || null,
      dayHigh: stock.dayHigh || null,
      yearLow: stock.yearLow || null,
      yearHigh: stock.yearHigh || null,
      priceAvg50: stock.priceAvg50 || null,
      priceAvg200: stock.priceAvg200 || null,
      ceo: stock.ceo || null,
      website: stock.website || null,
      isEtf: stock.isEtf || false,
      isActivelyTrading: stock.isActivelyTrading !== false
    };
  });
};

// Search stocks by term
export const searchStocks = (stocks, searchTerm) => {
  if (!searchTerm) {
    return stocks;
  }

  const term = searchTerm.toLowerCase();
  return stocks.filter(stock =>
    stock.symbol.toLowerCase().includes(term) ||
    stock.name.toLowerCase().includes(term) ||
    stock.sector.toLowerCase().includes(term)
  );
};

// Get statistics about stocks
export const getStatistics = (allStocks, recentViewed) => {
  return {
    totalStocks: allStocks.length,
    recentViewedCount: recentViewed.slice(0, 5).length,
    gainers: allStocks.filter(stock => stock.change > 0).length,
    losers: allStocks.filter(stock => stock.change < 0).length,
    totalVolume: allStocks.reduce((sum, stock) => sum + stock.volume, 0)
  };
};

// Get loading state information
export const getLoadingStateInfo = (allStocks, isAuthenticated, authLoading, loading) => {
  return {
    stocksLoaded: allStocks.length > 0,
    allDataLoaded: allStocks.length > 0 && (!isAuthenticated || !authLoading),
    isLoading: loading || authLoading
  };
};
