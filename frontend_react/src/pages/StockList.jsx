import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { List } from 'react-window';
import { usePaginatedStocks } from '../hooks/usePaginatedStocks';
import { useDebounce } from '../hooks/useDebounce';
import { formatStockData } from '../utils/stockUtils';
import StockRow from '../components/StockRow';

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];
const DEBOUNCE_DELAY = 1000;

// Stock list page component
const StockList = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInputValue, setSearchInputValue] = useState('');
  const [jumpPage, setJumpPage] = useState('');
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0]);

  // Debounce search input for better performance
  const debouncedSearchTerm = useDebounce(searchInputValue, DEBOUNCE_DELAY);

  // Fetch paginated stocks data using React Query
  const { data, isLoading, isError, error } = usePaginatedStocks(currentPage, debouncedSearchTerm, pageSize);

  const stocks = useMemo(() => data?.results ? formatStockData(data.results) : [], [data?.results]);
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 0;

  const isPaginationDisabled = isLoading;
  const isFirstPage = currentPage === 1;
  const isLastPage = currentPage === totalPages;
  const isVirtualized = pageSize === 100;

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm]);


  const handleSearch = (value) => {
    setSearchInputValue(value);
  };

  const handleViewStock = useCallback((symbol) => {
    navigate(`/stocks/${symbol}`);
  }, [navigate]);

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
  };

  const handleJumpToPage = () => {
    const page = parseInt(jumpPage, 10);
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setJumpPage('');
    }
  };
  const handleFirstPage = () => setCurrentPage(1);
  const handlePreviousPage = () => setCurrentPage(p => Math.max(1, p - 1));
  const handleNextPage = () => setCurrentPage(p => Math.min(totalPages, p + 1));
  const handleLastPage = () => setCurrentPage(totalPages);

  // Table header component (shared by both table and virtualized list)
  const TableHeader = () => (
    <thead>
      <tr className="bg-gray-800 border-b-2 border-yellow-400">
        <th className="px-4 py-3 text-left font-semibold text-yellow-400" style={{ width: '140px', minWidth: '140px' }}>Symbol</th>
        <th className="px-4 py-3 text-left font-semibold text-yellow-400" style={{ minWidth: '200px' }}>Company Name</th>
        <th className="px-4 py-3 text-right font-semibold text-yellow-400" style={{ width: '100px', minWidth: '100px' }}>Price</th>
        <th className="px-4 py-3 text-right font-semibold text-yellow-400" style={{ width: '100px', minWidth: '100px' }}>Change</th>
        <th className="px-4 py-3 text-right font-semibold text-yellow-400" style={{ width: '100px', minWidth: '100px' }}>Change%</th>
        <th className="px-4 py-3 text-right font-semibold text-yellow-400" style={{ width: '120px', minWidth: '120px' }}>Volume</th>
        <th className="px-4 py-3 text-center font-semibold text-yellow-400" style={{ width: '80px', minWidth: '80px' }}>Actions</th>
      </tr>
    </thead>
  );

  // Row renderer wrapper for react-window List component
  const Row = ({ index, style }) => (
    <StockRow index={index} style={style} stocks={stocks} onViewStock={handleViewStock} />
  );

  return (
    <div className="w-full bg-gray-950 min-h-screen">
      {/* Title */}
      <div className="max-w-7xl mx-auto px-4 pt-24 pb-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white">Stock List</h1>
          <p className="text-gray-400 mt-1 font-medium">Browse and search stocks</p>
        </div>

      {/* Search Input */}
      <div className="bg-gray-900 rounded-lg shadow-md p-6 border-t-4 border-yellow-400">
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search stocks by symbol, name, or sector..."
            value={searchInputValue}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full px-4 py-2 border border-gray-700 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none bg-gray-800 text-white placeholder-gray-500"
          />
          {searchInputValue && searchInputValue !== debouncedSearchTerm && (
            <p className="mt-2 text-sm text-gray-400">Searching for "{searchInputValue}"...</p>
          )}
        </div>

        {/* Page Size Selector */}
        <div className="mb-6 flex items-center gap-4">
          <label className="text-sm text-gray-400 font-medium">Items per page:</label>
          <div className="flex gap-2">
            {PAGE_SIZE_OPTIONS.map((size) => (
              <button
                key={size}
                onClick={() => handlePageSizeChange(size)}
                className={`px-4 py-2 rounded-lg font-medium transition text-sm ${
                  pageSize === size
                    ? 'bg-yellow-400 text-gray-950'
                    : 'bg-gray-800 text-yellow-400 border border-gray-700 hover:border-yellow-400'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {stocks.length > 0 ? (
          <>
            {/* Table / Virtualized List */}
            <div className="overflow-x-auto mb-6 border border-gray-700 rounded-lg">
              {isVirtualized ? (
                // Virtualized Table for 100 items
                <>
                  <table className="w-full text-sm">
                    <TableHeader />
                  </table>
                  <List
                    height={500}
                    rowCount={stocks.length}
                    rowHeight={48}
                    width="100%"
                    rowComponent={Row}
                    rowProps={{}}
                  />
                </>
              ) : (
                // Regular Table for 10, 25, 50 items
                <table className="w-full text-sm">
                  <TableHeader />
                  <tbody className="divide-y divide-gray-700">
                    {stocks.map((stock, idx) => (
                      <tr key={`${stock.symbol}-${idx}`} className="hover:bg-gray-800 transition">
                        <td className="px-4 py-3 font-semibold text-yellow-400">{stock.symbol}</td>
                        <td className="px-4 py-3 text-gray-300 truncate">{stock.name}</td>
                        <td className="px-4 py-3 text-right font-semibold text-white">
                          ${stock.price > 0 ? stock.price.toFixed(2) : 'N/A'}
                        </td>
                        <td className={`px-4 py-3 text-right font-semibold ${stock.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {stock.change !== null && stock.change !== undefined && stock.change !== 0 ? (
                            <>
                              {stock.change >= 0 ? '↗ +' : '↘ '}{stock.change.toFixed(2)}
                            </>
                          ) : (
                            <span className="text-gray-500">-</span>
                          )}
                        </td>
                        <td className={`px-4 py-3 text-right font-semibold ${stock.changePercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {stock.changePercent !== null && stock.changePercent !== undefined && stock.changePercent !== 0 ? (
                            <>{stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%</>
                          ) : (
                            <span className="text-gray-500">-</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-300">
                          {stock.volume > 0 ? stock.volume.toLocaleString() : <span className="text-gray-500">-</span>}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => handleViewStock(stock.symbol)}
                            className="text-yellow-400 font-semibold hover:text-yellow-300 transition text-sm"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-400">
                  Total {total} stocks • Page {currentPage} of {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleFirstPage}
                    disabled={isFirstPage || isPaginationDisabled}
                    className="px-3 py-2 border border-gray-700 rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed text-yellow-400 font-medium transition text-sm"
                  >
                    First
                  </button>
                  <button
                    onClick={handlePreviousPage}
                    disabled={isFirstPage || isPaginationDisabled}
                    className="px-3 py-2 border border-gray-700 rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed text-yellow-400 font-medium transition text-sm"
                  >
                    Previous
                  </button>
                  {isLoading && <span className="text-gray-400 text-sm">Loading...</span>}
                  <button
                    onClick={handleNextPage}
                    disabled={isLastPage || isPaginationDisabled}
                    className="px-3 py-2 border border-gray-700 rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed text-yellow-400 font-medium transition text-sm"
                  >
                    Next
                  </button>
                  <button
                    onClick={handleLastPage}
                    disabled={isLastPage || isPaginationDisabled}
                    className="px-3 py-2 border border-gray-700 rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed text-yellow-400 font-medium transition text-sm"
                  >
                    Last
                  </button>
                </div>
              </div>
              
              {/* Jump to page */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-400">Jump to page:</span>
                <input
                  type="number"
                  min="1"
                  max={totalPages}
                  value={jumpPage}
                  onChange={(e) => setJumpPage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleJumpToPage()}
                  placeholder="Enter page number"
                  className="px-3 py-2 bg-gray-800 text-white border border-gray-700 rounded focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none text-sm w-32"
                />
                <button
                  onClick={handleJumpToPage}
                  disabled={!jumpPage || isPaginationDisabled}
                  className="px-3 py-2 bg-yellow-400 text-gray-950 font-medium rounded hover:bg-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm"
                >
                  Go
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-400 font-medium">No stocks found</p>
            {isLoading && <p className="mt-4 text-gray-600">Loading stock data...</p>}
            {isError && <p className="text-red-500 font-semibold">Error loading stocks: {error?.message}</p>}
          </div>
        )}
      </div>
      </div>
    </div>
  );
};

export default StockList;
