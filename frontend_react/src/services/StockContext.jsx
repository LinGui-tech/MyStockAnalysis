import React, { createContext, useContext, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { useStockData } from '../hooks/useStockData';
import { 
  searchStocks, 
  getStatistics, 
  getLoadingStateInfo 
} from '../utils/stockUtils';

// Create stock context
const StockContext = createContext();

// Stock Context Provider
export const StockProvider = ({ children }) => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { 
    allStocks, 
    recentViewed, 
    loading, 
    loadStockData, 
    addToRecentViewed, 
    getRecentViewedStocks 
  } = useStockData();

  useEffect(() => {
    console.log('allStocks changed, length:', allStocks.length);
  }, [allStocks]);

  useEffect(() => {
    console.log('StockProvider mounting, loading stock data...');
    loadStockData();
  }, [loadStockData]);

  // Wrapper functions for context
  const wrappedSearchStocks = useCallback((searchTerm) => {
    return searchStocks(allStocks, searchTerm);
  }, [allStocks]);

  const wrappedGetStatistics = useCallback(() => {
    return getStatistics(allStocks, recentViewed);
  }, [allStocks, recentViewed]);

  const wrappedGetLoadingState = useCallback(() => {
    return getLoadingStateInfo(allStocks, isAuthenticated, authLoading, loading);
  }, [allStocks, isAuthenticated, authLoading, loading]);

  // Context value
  const value = {
    allStocks,
    recentViewed,
    loading,
    addToRecentViewed,
    getRecentViewedStocks,
    getStatistics: wrappedGetStatistics,
    searchStocks: wrappedSearchStocks,
    loadStockData,
    getLoadingState: wrappedGetLoadingState,
    favorites: new Set() // Placeholder for favorites
  };

  return (
    <StockContext.Provider value={value}>
      {children}
    </StockContext.Provider>
  );
};

// Custom hook to use stock context
export const useStocks = () => {
  const context = useContext(StockContext);
  if (!context) {
    throw new Error('useStocks must be used within a StockProvider');
  }
  return context;
};
