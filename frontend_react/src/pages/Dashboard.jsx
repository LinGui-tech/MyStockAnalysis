import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStocks } from '../services/StockContext';
import apiService from '../services/apiService';

// Dashboard page component
const Dashboard = () => {
  const { allStocks, loading, getStatistics, getRecentViewedStocks } = useStocks();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState({
    statistics: { totalStocks: null, gainers: null, losers: null },
    recentViewedStocks: []
  });
  const [statsLoading, setStatsLoading] = useState(true);

  // Fetch statistics from backend
  useEffect(() => {
    const fetchStatistics = async () => {
      setStatsLoading(true);
      try {
        // Use optimized stats API - single request returns all statistics
        const response = await apiService.getStockStats();
        const stats = response.data?.data || response.data || {};
        
        console.log('Stock statistics from optimized API:', stats);
        
        setDashboardData(prev => ({
          ...prev,
          statistics: { 
            totalStocks: stats.total || 0, 
            gainers: stats.gainers || 0,
            losers: stats.losers || 0
          }
        }));
      } catch (error) {
        console.error('Failed to fetch statistics:', error);
        // Fallback: show placeholder values
        setDashboardData(prev => ({
          ...prev,
          statistics: { 
            totalStocks: 0, 
            gainers: 0,
            losers: 0
          }
        }));
      } finally {
        setStatsLoading(false);
      }
    };
    
    fetchStatistics();
  }, []);

  useEffect(() => {
    const statistics = getStatistics();
    const recentViewedStocks = getRecentViewedStocks();
    setDashboardData(prev => ({
      ...prev,
      recentViewedStocks
    }));
  }, [allStocks, getStatistics, getRecentViewedStocks]);

  const StatCard = ({ title, value, icon, color = 'blue', isLoading = false }) => {
    const colorMap = {
      blue: { border: 'border-yellow-400', text: 'text-yellow-400', bg: 'bg-gray-800' },
      green: { border: 'border-green-500', text: 'text-green-400', bg: 'bg-gray-800' },
      red: { border: 'border-red-500', text: 'text-red-400', bg: 'bg-gray-800' }
    };
    const colors = colorMap[color] || colorMap.blue;
    
    return (
      <div className={`${colors.bg} rounded-lg shadow-md p-6 border-l-4 ${colors.border} hover:shadow-lg transition`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm font-semibold">{title}</p>
            {isLoading ? (
              <div className="mt-2 h-9 w-24 bg-gray-700 animate-pulse rounded"></div>
            ) : (
              <p className={`text-3xl font-bold ${colors.text} mt-2`}>
                {value !== null ? value.toLocaleString() : '--'}
              </p>
            )}
          </div>
          <div className="text-4xl opacity-20">{icon}</div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center pt-20 bg-gray-950">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-700 border-t-yellow-400"></div>
        <p className="mt-4 text-gray-400">Loading dashboard data...</p>
      </div>
    );
  }

  return (
    <div className="w-full bg-gray-950 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 pt-24 pb-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 mt-1 font-medium">Stock Analysis Platform Overview</p>
        </div>

      {/* Statistics cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard 
          title="Total Stocks" 
          value={dashboardData.statistics.totalStocks} 
          icon="📊"
          color="blue"
          isLoading={statsLoading}
        />
        <StatCard 
          title="Gainers" 
          value={dashboardData.statistics.gainers} 
          icon="📈"
          color="green"
          isLoading={statsLoading}
        />
        <StatCard 
          title="Losers" 
          value={dashboardData.statistics.losers} 
          icon="📉"
          color="red"
          isLoading={statsLoading}
        />
      </div>

      {/* Recently viewed and quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recently viewed stocks */}
        <div className="bg-gray-900 rounded-lg shadow-md p-6 border-t-4 border-yellow-400">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-white">Recently Viewed</h2>
            <button 
              onClick={() => navigate('/stocks')}
              className="text-yellow-400 font-medium hover:text-yellow-300 text-sm"
            >
              View All →
            </button>
          </div>
          
          {dashboardData.recentViewedStocks.length > 0 ? (
            <div className="space-y-3">
              {dashboardData.recentViewedStocks.slice(0, 5).map((item) => (
                <div 
                  key={item.symbol}
                  className="flex items-center justify-between p-3 bg-gray-800 rounded hover:bg-gray-700 transition border border-gray-700"
                >
                  <div className="flex-1">
                    <p className="font-semibold text-white">{item.symbol} - {item.name}</p>
                    <p className="text-sm text-gray-400">${item.price.toFixed(2)}</p>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${item.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {item.change >= 0 ? '+' : ''}{item.change.toFixed(2)}
                    </p>
                    <button
                      onClick={() => navigate(`/stocks/${item.symbol}`)}
                      className="text-yellow-400 font-medium hover:text-yellow-300 text-sm mt-1"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-400 mb-4 font-medium">No recently viewed stocks</p>
              <button
                onClick={() => navigate('/stocks')}
                className="px-4 py-2 bg-yellow-400 text-gray-950 rounded hover:bg-yellow-500 transition font-semibold"
              >
                Browse Stocks
              </button>
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="bg-gray-900 rounded-lg shadow-md p-6 border-t-4 border-yellow-400">
          <h2 className="text-lg font-semibold text-white mb-6">Quick Actions</h2>
          <div className="space-y-3">
            <button 
              onClick={() => navigate('/stocks')}
              className="w-full py-3 bg-yellow-400 text-gray-950 rounded-lg hover:bg-yellow-500 transition font-semibold shadow-md"
            >
              Browse Stock List
            </button>
            <button 
              onClick={() => navigate('/profile')}
              className="w-full py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition font-semibold border border-gray-700"
            >
              Profile Settings
            </button>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Dashboard;
