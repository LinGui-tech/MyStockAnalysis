import React, { useState, useEffect } from 'react';
import apiService from '../services/apiService';
import apiConfig from '../config/api';

const BatchDataProcessingPage = () => {
  const [syncStatus, setSyncStatus] = useState({});
  const [loading, setLoading] = useState(false);

  const dataTypes = [
    {
      id: 'stock-list',
      name: 'Stock List',
      description: 'All available stocks with symbols and company names',
      endpoint: 'stock-list',
      icon: '📋',
      noSymbolsRequired: true
    },
    {
      id: 'profiles',
      name: 'Company Profiles',
      description: 'Company basic information, CEO, sector, industry (from stock_list)',
      endpoint: 'profiles',
      icon: '🏢',
      noSymbolsRequired: true
    },
    {
      id: 'statements',
      name: 'Income Statements',
      description: 'Revenue, expenses, net income, EPS (from stock_list)',
      endpoint: 'income-statements',
      icon: '📊',
      noSymbolsRequired: true
    },
    {
      id: 'ratios',
      name: 'Financial Ratios',
      description: 'P/E ratio, debt-to-equity, profitability metrics',
      endpoint: 'ratios',
      icon: '📈',
      noSymbolsRequired: true
    },
    {
      id: 'key-metrics',
      name: 'Key Metrics',
      description: 'Market cap, ROE, ROA, dividend yield (from stock_list)',
      endpoint: 'key-metrics',
      icon: '🎯',
      noSymbolsRequired: true
    },
    {
      id: 'quotes',
      name: 'Stock Quotes',
      description: 'Current prices, volume, market data (from stock_list)',
      endpoint: 'quotes',
      icon: '💹',
      noSymbolsRequired: true
    }
  ];

  const handleSyncData = async (endpoint, noSymbolsRequired = false) => {
    if (loading) return;

    setLoading(true);
    const endpointMap = {
      'stock-list': apiConfig.ENDPOINTS.BULK_DATA_SYNC_STOCK_LIST,
      'profiles': apiConfig.ENDPOINTS.BULK_DATA_SYNC_PROFILES,
      'income-statements': apiConfig.ENDPOINTS.BULK_DATA_SYNC_STATEMENTS,
      'ratios': apiConfig.ENDPOINTS.BULK_DATA_SYNC_RATIOS,
      'quotes': apiConfig.ENDPOINTS.BULK_DATA_SYNC_QUOTES,
      'key-metrics': apiConfig.ENDPOINTS.BULK_DATA_SYNC_KEY_METRICS
    };

    try {
      const response = await apiService.request(endpointMap[endpoint], {
        method: 'POST',
        data: {},
        includeAuth: false
      });

      setSyncStatus(prev => ({
        ...prev,
        [endpoint]: {
          success: true,
          result: response.data.data,
          timestamp: new Date().toLocaleTimeString()
        }
      }));
    } catch (error) {
      setSyncStatus(prev => ({
        ...prev,
        [endpoint]: {
          success: false,
          error: error.message,
          timestamp: new Date().toLocaleTimeString()
        }
      }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">Collect Data</h1>
          <p className="text-xl text-gray-400">
            Fetch financial data from FMP API in bulk. Each data type is processed one-click.
          </p>
        </div>

        {/* Data Type Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {dataTypes.map((dataType) => (
            <div
              key={dataType.id}
              className="bg-gray-800 border-t-4 border-yellow-400 rounded-lg p-6 hover:shadow-lg transition"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="text-4xl mb-2">{dataType.icon}</div>
                  <h3 className="text-xl font-bold text-white">{dataType.name}</h3>
                  <p className="text-sm text-gray-400 mt-2">{dataType.description}</p>
                </div>
              </div>

              <button
                onClick={() => handleSyncData(dataType.endpoint, dataType.noSymbolsRequired)}
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-gray-900 font-bold rounded-lg hover:from-yellow-400 hover:to-yellow-500 disabled:opacity-50 transition"
              >
                {loading && syncStatus[dataType.endpoint]?.error !== undefined 
                  ? 'Processing...' 
                  : 'Sync ' + dataType.name}
              </button>

              {/* Status Display */}
              {syncStatus[dataType.endpoint] && (
                <div className={`mt-4 p-3 rounded-lg text-sm ${
                  syncStatus[dataType.endpoint].success 
                    ? 'bg-green-900 text-green-200 border border-green-700'
                    : 'bg-red-900 text-red-200 border border-red-700'
                }`}>
                  {syncStatus[dataType.endpoint].success ? (
                    <div>
                      <p className="font-semibold">✓ Sync Completed</p>
                      <p>Success: {syncStatus[dataType.endpoint].result?.successCount}/{syncStatus[dataType.endpoint].result?.total}</p>
                      <p className="text-xs mt-1">Duration: {(syncStatus[dataType.endpoint].result?.duration / 1000).toFixed(2)}s</p>
                    </div>
                  ) : (
                    <div>
                      <p className="font-semibold">✗ Sync Failed</p>
                      <p>{syncStatus[dataType.endpoint].error}</p>
                    </div>
                  )}
                  <p className="text-xs mt-2 opacity-75">{syncStatus[dataType.endpoint].timestamp}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Info Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Data Coverage */}
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h3 className="text-lg font-bold text-white mb-4">📦 Data Coverage</h3>
            <ul className="space-y-2 text-gray-300 text-sm">
              <li>✓ 40+ Popular US stocks included</li>
              <li>✓ Company profiles & industry data</li>
              <li>✓ 5 years of financial history</li>
              <li>✓ Annual financial statement</li>
              <li>✓ 100+ financial metrics</li>
              <li>✓ Real-time updates</li>
            </ul>
          </div>

          {/* Features */}
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h3 className="text-lg font-bold text-white mb-4">⚡ Features</h3>
            <ul className="space-y-2 text-gray-300 text-sm">
              <li>✓ One-click batch processing</li>
              <li>✓ Automatic error recovery</li>
              <li>✓ Progress tracking & logging</li>
              <li>✓ Local PostgreSQL storage</li>
              <li>✓ Vector database integration</li>
              <li>✓ AI-powered analysis</li>
            </ul>
          </div>
        </div>

        {/* Storage Info */}
        <div className="mt-8 bg-blue-900 bg-opacity-30 border border-blue-700 rounded-lg p-6">
          <h3 className="text-lg font-bold text-blue-200 mb-3">💾 Data Storage</h3>
          <p className="text-blue-100">
            All synced data is stored in PostgreSQL database and indexed for fast retrieval. Company profile data 
            is automatically available in the Stock List page. Financial data is optimized for AI analysis and vector search.
          </p>
        </div>
      </div>
    </div>
  );
};

export default BatchDataProcessingPage;
