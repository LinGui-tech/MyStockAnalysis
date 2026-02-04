import React, { useState } from 'react';
import apiService from '../services/apiService';

export default function StockAnalysisPage() {
  const [stockSymbol, setStockSymbol] = useState('');
  const [loading, setLoading] = useState(false);
  const [completedSteps, setCompletedSteps] = useState(0);
  const [message, setMessage] = useState('');
  const [indexStats, setIndexStats] = useState(null);
  const [batchResults, setBatchResults] = useState(null);

  const handleCollectData = async () => {
    if (!stockSymbol.trim()) {
      setMessage('Please enter a stock symbol');
      return;
    }

    setLoading(true);
    setMessage('Collecting data...');

    try {
      const response = await apiService.collectStockData(stockSymbol.toUpperCase());

      if (response.data.success) {
        setMessage('✓ Data collection completed');
        setCompletedSteps(1);
      } else {
        setMessage(`Error: ${response.data.message || 'Data collection failed'}`);
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleProcessData = async () => {
    if (!stockSymbol.trim()) return;

    setLoading(true);
    setMessage('Processing data...');

    try {
      const response = await apiService.processStockData(stockSymbol.toUpperCase());

      if (response.data.success) {
        setMessage(`✓ Data processing completed (${response.data.chunksCount || 0} text chunks)`);
        setCompletedSteps(2);
      } else {
        setMessage(`Error: ${response.data.message || 'Data processing failed'}`);
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleStoreVectors = async () => {
    if (!stockSymbol.trim()) return;

    setLoading(true);
    setMessage('Storing vectors...');

    try {
      const response = await apiService.storeVectors(stockSymbol.toUpperCase());

      if (response.data.success) {
        setMessage(`✓ Vector storage completed (${response.data.vectorsStored || 0} vectors)`);
        setCompletedSteps(3);
        await fetchIndexStats();
      } else {
        setMessage(`Error: ${response.data.message || 'Vector storage failed'}`);
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleFullAnalysis = async () => {
    if (!stockSymbol.trim()) {
      setMessage('Please enter a stock symbol');
      return;
    }

    setLoading(true);
    setMessage('Running full analysis...');

    try {
      const response = await apiService.fullAnalysis(stockSymbol.toUpperCase());

      if (response.data.success) {
        setMessage('✓ Full analysis completed');
        setCompletedSteps(3);
        await fetchIndexStats();
      } else {
        setMessage(`Error: ${response.data.message || 'Analysis failed'}`);
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchIndexStats = async () => {
    try {
      const response = await apiService.getIndexStats();

      if (response.data.stats) {
        setIndexStats(response.data.stats);
      }
    } catch (error) {
      console.error('Failed to fetch index stats:', error);
    }
  };

  const handleGetStats = async () => {
    setLoading(true);
    setMessage('Loading statistics...');

    try {
      await fetchIndexStats();
      setMessage('✓ Statistics loaded');
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleProcessAllStocks = async () => {
    setLoading(true);
    setMessage('Processing all stocks, this may take a while...');
    setBatchResults(null);

    try {
      const response = await apiService.processAllStocks();

      if (response.data.success) {
        setMessage(`✓ Batch processing completed`);
        setBatchResults(response.data.data);
        await fetchIndexStats();
      } else {
        setMessage(`Error: ${response.data.message || 'Batch processing failed'}`);
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-white mb-2">Stock Process</h1>
          <p className="text-xl text-gray-400">
            Process data and store data to pinecone vector database for AI diagnosis.
          </p>
        </div>

        {/* Input Section */}
        <div className="bg-gray-900 border border-yellow-400 border-opacity-20 rounded-lg p-6 mb-8">
          <label className="block text-white font-medium mb-3">Stock Symbol</label>
          <div className="flex gap-4">
            <input
              type="text"
              value={stockSymbol}
              onChange={(e) => setStockSymbol(e.target.value.toUpperCase())}
              placeholder="Enter stock symbol, e.g. AAPL"
              className="flex-1 bg-gray-800 border border-yellow-400 border-opacity-30 text-white px-4 py-3 rounded focus:outline-none focus:border-yellow-400 focus:border-opacity-100"
              disabled={loading}
            />
            <button
              onClick={handleFullAnalysis}
              disabled={loading || !stockSymbol.trim()}
              className="bg-yellow-400 text-gray-950 font-bold px-8 py-3 rounded hover:bg-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Processing...' : 'Process One'}
            </button>
            <button
              onClick={handleProcessAllStocks}
              disabled={loading}
              className="bg-yellow-400 text-gray-950 font-bold px-8 py-3 rounded hover:bg-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Processing...' : 'Process All'}
            </button>
          </div>
        </div>

        {/* Message Display */}
        {message && (
          <div
            className={`border rounded-lg p-4 mb-8 ${
              message.includes('✓')
                ? 'bg-green-900 bg-opacity-20 border-green-400 border-opacity-50 text-green-300'
                : message.includes('Error')
                ? 'bg-red-900 bg-opacity-20 border-red-400 border-opacity-50 text-red-300'
                : 'bg-blue-900 bg-opacity-20 border-blue-400 border-opacity-50 text-blue-300'
            }`}
          >
            {message}
          </div>
        )}

        {/* Batch Processing Results */}
        {batchResults && (
          <div className="bg-gray-900 border border-yellow-400 border-opacity-20 rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-white mb-6">Batch Processing Results</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-800 border border-yellow-400 border-opacity-20 rounded p-4">
                <div className="text-gray-400 text-sm mb-2">Total Stocks</div>
                <div className="text-3xl font-bold text-yellow-400">{batchResults.total}</div>
              </div>
              <div className="bg-gray-800 border border-green-400 border-opacity-20 rounded p-4">
                <div className="text-gray-400 text-sm mb-2">Successful</div>
                <div className="text-3xl font-bold text-green-400">{batchResults.successful}</div>
              </div>
              <div className="bg-gray-800 border border-red-400 border-opacity-20 rounded p-4">
                <div className="text-gray-400 text-sm mb-2">Failed</div>
                <div className="text-3xl font-bold text-red-400">{batchResults.failed}</div>
              </div>
              <div className="bg-gray-800 border border-blue-400 border-opacity-20 rounded p-4">
                <div className="text-gray-400 text-sm mb-2">Total Vectors Stored</div>
                <div className="text-3xl font-bold text-blue-400">{batchResults.vectorsStored}</div>
              </div>
            </div>
            
            {batchResults.failedSymbols && batchResults.failedSymbols.length > 0 && (
              <div className="mt-6 bg-red-900 bg-opacity-20 border border-red-400 border-opacity-50 rounded p-4">
                <h3 className="text-lg font-bold text-red-300 mb-3">Failed Stocks</h3>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {batchResults.failedSymbols.map((item, idx) => (
                    <div key={idx} className="text-sm text-red-200 font-mono break-words">
                      {item.symbol}: {item.error}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Index Statistics */}
        {indexStats && (
          <div className="bg-gray-900 border border-yellow-400 border-opacity-20 rounded-lg p-6">
            <h2 className="text-2xl font-bold text-white mb-6">Vector Database Statistics</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-800 border border-yellow-400 border-opacity-20 rounded p-4">
                <div className="text-gray-400 text-sm mb-2">Total Vectors</div>
                <div className="text-3xl font-bold text-yellow-400">
                  {indexStats.totalVectorCount || 0}
                </div>
              </div>
              <div className="bg-gray-800 border border-yellow-400 border-opacity-20 rounded p-4">
                <div className="text-gray-400 text-sm mb-2">Vector Dimension</div>
                <div className="text-3xl font-bold text-yellow-400">
                  {indexStats.dimension || 0}
                </div>
              </div>
              <div className="bg-gray-800 border border-yellow-400 border-opacity-20 rounded p-4">
                <div className="text-gray-400 text-sm mb-2">Index Size</div>
                <div className="text-3xl font-bold text-yellow-400">
                  {indexStats.indexSize || 'N/A'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Usage Tips */}
        <div className="mt-8 bg-gray-900 border border-yellow-400 border-opacity-20 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Usage Tips</h3>
          <ul className="space-y-2 text-gray-400 text-sm">
            <li>✓ Enter a valid stock symbol</li>
            <li>✓ Use "Process One" to process one stock automatically</li>
            <li>✓ Use "Process All" to process all stocks automatically</li>
            <li>✓ Store stock data to pinecone vector database</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
