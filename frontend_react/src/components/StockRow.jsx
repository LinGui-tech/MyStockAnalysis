import React from 'react';

// Stock row component for virtualized table
const StockRow = ({ index, style, stocks, onViewStock }) => {
  const stock = stocks[index];
  if (!stock) return null;

  return (
    <div style={style} className="flex border-b border-gray-700 hover:bg-gray-800 transition">
      <div className="px-4 py-3 text-sm font-semibold text-yellow-400 flex items-center flex-shrink-0" style={{ width: '140px', minWidth: '140px' }}>{stock.symbol}</div>
      <div className="px-4 py-3 text-sm text-gray-300 flex-1 flex items-center truncate" style={{ minWidth: '200px' }}>{stock.name}</div>
      <div className="px-4 py-3 text-right font-semibold text-white flex items-center justify-end flex-shrink-0" style={{ width: '100px', minWidth: '100px' }}>
        ${stock.price > 0 ? stock.price.toFixed(2) : 'N/A'}
      </div>
      <div className={`px-4 py-3 text-right font-semibold flex items-center justify-end flex-shrink-0 ${stock.change >= 0 ? 'text-green-400' : 'text-red-400'}`} style={{ width: '100px', minWidth: '100px' }}>
        {stock.change !== null && stock.change !== undefined && stock.change !== 0 ? (
          <>{stock.change >= 0 ? '↗ +' : '↘ '}{stock.change.toFixed(2)}</>
        ) : (
          <span className="text-gray-500">-</span>
        )}
      </div>
      <div className={`px-4 py-3 text-right font-semibold flex items-center justify-end flex-shrink-0 ${stock.changePercent >= 0 ? 'text-green-400' : 'text-red-400'}`} style={{ width: '100px', minWidth: '100px' }}>
        {stock.changePercent !== null && stock.changePercent !== undefined && stock.changePercent !== 0 ? (
          <>{stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%</>
        ) : (
          <span className="text-gray-500">-</span>
        )}
      </div>
      <div className="px-4 py-3 text-right text-gray-300 flex items-center justify-end flex-shrink-0" style={{ width: '120px', minWidth: '120px' }}>
        {stock.volume > 0 ? stock.volume.toLocaleString() : <span className="text-gray-500">-</span>}
      </div>
      <div className="px-4 py-3 text-center flex items-center justify-center flex-shrink-0" style={{ width: '80px', minWidth: '80px' }}>
        <button
          onClick={() => onViewStock(stock.symbol)}
          className="text-yellow-400 font-semibold hover:text-yellow-300 transition text-sm"
        >
          View
        </button>
      </div>
    </div>
  );
};

export default StockRow;
