import React from 'react';

// Stock row component for virtualized table
const StockRow = ({ index, style, stocks, onViewStock }) => {
  const stock = stocks[index];
  if (!stock) return null;

  return (
    <div style={style} className="flex border-b border-gray-700 hover:bg-gray-800 transition">
      <div className="px-4 py-3 text-sm font-semibold text-yellow-400 w-20 flex items-center">{stock.symbol}</div>
      <div className="px-4 py-3 text-sm text-gray-300 flex-1 flex items-center truncate">{stock.name}</div>
      <div className="px-4 py-3 text-right font-semibold text-white w-24 flex items-center justify-end">
        ${stock.price > 0 ? stock.price.toFixed(2) : 'N/A'}
      </div>
      <div className={`px-4 py-3 text-right font-semibold w-24 flex items-center justify-end ${stock.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
        {stock.change !== null && stock.change !== undefined && stock.change !== 0 ? (
          <>{stock.change >= 0 ? '↗ +' : '↘ '}{stock.change.toFixed(2)}</>
        ) : (
          <span className="text-gray-500">-</span>
        )}
      </div>
      <div className={`px-4 py-3 text-right font-semibold w-20 flex items-center justify-end ${stock.changePercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
        {stock.changePercent !== null && stock.changePercent !== undefined && stock.changePercent !== 0 ? (
          <>{stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%</>
        ) : (
          <span className="text-gray-500">-</span>
        )}
      </div>
      <div className="px-4 py-3 text-right text-gray-300 w-28 flex items-center justify-end">
        {stock.volume > 0 ? stock.volume.toLocaleString() : <span className="text-gray-500">-</span>}
      </div>
      <div className="px-4 py-3 text-center w-16 flex items-center justify-center">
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
