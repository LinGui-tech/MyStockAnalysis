import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { useStocks } from '../services/StockContext';
import apiService from '../services/apiService';

// Stock Detail Page Component
const StockDetail = () => {
  const { symbol } = useParams();
  const navigate = useNavigate();
  const { allStocks, addToRecentViewed } = useStocks();
  const [loading, setLoading] = useState(true);
  const [stockData, setStockData] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [activeIndicator, setActiveIndicator] = useState('price');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (symbol) {
      loadStockDetail(symbol);
    }
  }, [symbol]);

  // Load stock detail data
  const loadStockDetail = async (symbol) => {
    setLoading(true);
    try {
      // Find corresponding stock data from allStocks
      const stock = allStocks.find(s => s.symbol === symbol);
      if (stock) {
        setStockData(stock);
        // Add to recent viewed
        addToRecentViewed(stock);
        // Generate chart data
        const data = generateChartData(stock);
        setChartData(data);
      } else {
        setMessage('Stock not found');
      }
    } catch (error) {
      console.error('Failed to load stock details:', error);
      setMessage('Failed to load stock details');
    } finally {
      setLoading(false);
    }
  };

  // Generate chart data
  const generateChartData = (stock) => {
    try {
      // Fallback to mock data
      const basePrice = stock.price;
      const chartData = [];

      for (let i = 0; i < 30; i++) {
        const date = new Date();
        date.setDate(date.getDate() - (29 - i));
        const price = basePrice + (Math.random() - 0.5) * 20;

        chartData.push({
          date: date.toLocaleDateString(),
          price: price.toFixed(2),
          ma5: (price * 0.98).toFixed(2),
          ma20: (price * 0.95).toFixed(2),
          volume: Math.floor(Math.random() * 10000000),
          rsi: Math.floor(Math.random() * 100),
          macd: (Math.random() - 0.5) * 5
        });
      }

      return chartData;
    } catch (error) {
      console.error('Failed to fetch price data:', error);
      return [];
    }
  };

  // Render technical indicator charts
  const renderChart = () => {
    if (!chartData.length) return null;

    const chartConfigs = {
      price: {
        title: 'Price Trend',
        dataKey: 'price',
        color: '#3b82f6'
      },
      ma: {
        title: 'MA Lines',
        lines: [
          { dataKey: 'price', color: '#3b82f6', name: 'Price' },
          { dataKey: 'ma5', color: '#10b981', name: 'MA5' },
          { dataKey: 'ma20', color: '#f59e0b', name: 'MA20' }
        ]
      },
      rsi: {
        title: 'RSI Indicator',
        dataKey: 'rsi',
        color: '#8b5cf6'
      },
      macd: {
        title: 'MACD Indicator',
        dataKey: 'macd',
        color: '#ec4899'
      }
    };

    const config = chartConfigs[activeIndicator];

    return (
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          {config.lines ? (
            config.lines.map((line, index) => (
              <Line
                key={index}
                type="monotone"
                dataKey={line.dataKey}
                stroke={line.color}
                name={line.name}
                strokeWidth={2}
                dot={false}
              />
            ))
          ) : (
            <Line
              type="monotone"
              dataKey={config.dataKey}
              stroke={config.color}
              strokeWidth={2}
              dot={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    );
  };

  if (loading) {
    return (
      <div className="w-full bg-gray-950 min-h-screen flex flex-col items-center justify-center pt-20">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-700 border-t-yellow-400"></div>
        <p className="mt-4 text-gray-400">Loading stock details...</p>
      </div>
    );
  }

  if (!stockData) {
    return (
      <div className="w-full bg-gray-950 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 pt-24 pb-8">
          <div className="bg-gray-900 rounded-lg shadow-md p-6 text-center border-t-4 border-yellow-400">
            <p className="text-gray-400 mb-4">Stock data not found</p>
            <button
              onClick={() => navigate('/stocks')}
              className="bg-yellow-400 text-gray-950 px-4 py-2 rounded hover:bg-yellow-500 font-medium"
            >
              Back to Stock List
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-gray-950 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 pt-24 pb-8">
        {/* Message notification */}
        {message && (
          <div className="mb-4 p-4 bg-green-900 border border-green-700 rounded text-green-200">
            {message}
          </div>
        )}

        {/* Stock Basic Information */}
        <div className="bg-gray-900 rounded-lg shadow-md p-6 mb-6 border-t-4 border-yellow-400">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold text-white">
                {stockData.symbol}
              </h1>
            <p className="text-gray-400 text-lg mt-1">{stockData.name}</p>
            <div className="flex items-center gap-4 mt-4">
              <span className="text-4xl font-bold text-yellow-400">
                ${stockData.price.toFixed(2)}
              </span>
              <span
                className={`text-xl font-semibold ${
                  stockData.change >= 0 ? 'text-green-400' : 'text-red-400'
                }`}
              >
                {stockData.change >= 0 ? '📈' : '📉'}{' '}
                {stockData.change >= 0 ? '+' : ''}{stockData.change.toFixed(2)} (
                {stockData.changePercent.toFixed(2)}%)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        <div className="bg-gray-900 rounded-lg shadow-md p-6 border-t-4 border-yellow-400">
          <p className="text-yellow-400 text-sm font-medium">Volume</p>
          <p className="text-2xl font-bold text-white mt-2">
            {stockData.volume?.toLocaleString() || 'N/A'}
          </p>
        </div>
        <div className="bg-gray-900 rounded-lg shadow-md p-6 border-t-4 border-yellow-400">
          <p className="text-yellow-400 text-sm font-medium">Market Cap</p>
          <p className="text-2xl font-bold text-white mt-2">
            {stockData.marketCap || 'N/A'}
          </p>
        </div>
        <div className="bg-gray-900 rounded-lg shadow-md p-6 border-t-4 border-yellow-400">
          <p className="text-yellow-400 text-sm font-medium">P/E Ratio</p>
          <p className="text-2xl font-bold text-white mt-2">
            {stockData.peRatio || 'N/A'}
          </p>
        </div>
        <div className="bg-gray-900 rounded-lg shadow-md p-6 border-t-4 border-yellow-400">
          <p className="text-yellow-400 text-sm font-medium">Dividend Yield</p>
          <p className="text-2xl font-bold text-white mt-2">
            {stockData.dividendYield ? `${stockData.dividendYield}%` : 'N/A'}
          </p>
        </div>
        <div className="bg-gray-900 rounded-lg shadow-md p-6 border-t-4 border-yellow-400">
          <p className="text-yellow-400 text-sm font-medium">Beta</p>
          <p className="text-2xl font-bold text-white mt-2">
            {stockData.beta || 'N/A'}
          </p>
        </div>
        <div className="bg-gray-900 rounded-lg shadow-md p-6 border-t-4 border-yellow-400">
          <p className="text-yellow-400 text-sm font-medium">Sector</p>
          <p className="text-2xl font-bold text-white mt-2">
            {stockData.sector || 'N/A'}
          </p>
        </div>
      </div>

      {/* Technical Indicator Charts */}
      <div className="bg-gray-900 rounded-lg shadow-md p-6 border-t-4 border-yellow-400">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
          <h2 className="text-xl font-bold text-white">Technical Indicators</h2>
          <button
            onClick={() => loadStockDetail(symbol)}
            className="text-yellow-400 hover:text-yellow-300 font-medium text-sm"
          >
            🔄 Refresh
          </button>
        </div>

        {/* Chart tabs */}
        <div className="mb-6 flex flex-wrap gap-2 border-b border-gray-700">
          {[
            { key: 'price', label: 'Price Trend' },
            { key: 'ma', label: 'MA Lines' },
            { key: 'rsi', label: 'RSI' },
            { key: 'macd', label: 'MACD' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveIndicator(tab.key)}
              className={`px-4 py-3 font-medium border-b-2 transition ${
                activeIndicator === tab.key
                  ? 'border-yellow-400 text-yellow-400'
                  : 'border-transparent text-gray-400 hover:text-yellow-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {renderChart()}
      </div>
      </div>
    </div>
  );
};

export default StockDetail;
