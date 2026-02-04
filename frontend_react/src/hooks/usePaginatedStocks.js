import { useQuery } from '@tanstack/react-query';
import apiService from '../services/apiService';

/**
 * Custom hook for fetching paginated stock data using React Query
 * @param {number} page - Current page number (1-based)
 * @param {string} search - Search term
 * @param {number} pageSize - Items per page (default: 100)
 */
export const usePaginatedStocks = (page = 1, search = '', pageSize = 10) => {
  const skip = (page - 1) * pageSize;

  return useQuery({
    queryKey: ['stocks', page, search, pageSize],
    queryFn: async () => {
      const response = await apiService.getStocks({
        skip,
        take: pageSize,
        search
      });
      
      // Extract data from nested structure
      const apiData = response.data;
      const result = {
        results: apiData?.data?.results || [],
        total: apiData?.data?.total || 0,
        page,
        pageSize,
        totalPages: Math.ceil((apiData?.data?.total || 0) / pageSize)
      };
      
      return result;
    },
    keepPreviousData: true,
    staleTime: 60000,    // Keep data fresh for 60 seconds
    gcTime: 5 * 60 * 1000  // Cache data for 5 minutes
  });
};
