import { useState, useCallback } from 'react';
import apiService from '../services/apiService';
import { formatStockData } from '../utils/stockUtils';

// Custom hook for stock data management
export const useStockData = () => {
  const [allStocks, setAllStocks] = useState([]);
  const [recentViewed, setRecentViewed] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load stock data from API
  const loadStockData = useCallback(async () => {
    setLoading(true);
    try {
      console.log('Loading stock data from API...');
      const response = await apiService.getStocks();
      console.log('API Response:', response);
      
      // Handle nested data structure: response.data is the entire API response
      const apiData = response.data;
      const stockData = apiData?.data?.results || apiData?.results || apiData?.data || [];
      
      console.log('Stock data from API:', stockData);

      if (Array.isArray(stockData) && stockData.length > 0) {
        const formattedData = formatStockData(stockData);
        console.log('Formatted stock data:', formattedData);
        setAllStocks(formattedData);
      } else {
        console.log('No stock data received');
        setAllStocks([]);
      }

      // Load recent viewed from localStorage
      const savedRecentViewed = localStorage.getItem('recentViewedStocks');
      if (savedRecentViewed) {
        setRecentViewed(JSON.parse(savedRecentViewed));
      }
    } catch (error) {
      console.error('Failed to load stock data:', error);
      // Fallback to mock data
      const fallbackStocks = [
        { symbol: 'AAPL', name: 'Apple Inc.', price: 225.50, change: 5.20, changePercent: 2.36, volume: 12583424, sector: 'Technology' },
        { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 178.30, change: -2.10, changePercent: -1.16, volume: 10542737, sector: 'Technology' },
        { symbol: 'MSFT', name: 'Microsoft Corporation', price: 465.20, change: 8.90, changePercent: 1.95, volume: 69851464, sector: 'Technology' },
        { symbol: 'TSLA', name: 'Tesla Inc.', price: 415.80, change: -12.40, changePercent: -2.90, volume: 12831514, sector: 'Automotive' },
        { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 206.90, change: 3.75, changePercent: 1.85, volume: 96354935, sector: 'E-commerce' }
      ];
      setAllStocks(fallbackStocks);
    } finally {
      setLoading(false);
    }
  }, []);

  // Add to recent viewed
  const addToRecentViewed = useCallback((stock) => {
    setRecentViewed(prev => {
      const newRecentViewed = prev.filter(item => item.symbol !== stock.symbol);
      newRecentViewed.unshift(stock);
      if (newRecentViewed.length > 10) {
        newRecentViewed.pop();
      }
      localStorage.setItem('recentViewedStocks', JSON.stringify(newRecentViewed));
      return newRecentViewed;
    });
  }, []);

  // Get recent viewed stocks (last 5)
  const getRecentViewedStocks = useCallback(() => {
    return recentViewed.slice(0, 5);
  }, [recentViewed]);

  return {
    allStocks,
    recentViewed,
    loading,
    loadStockData,
    addToRecentViewed,
    getRecentViewedStocks
  };
};
