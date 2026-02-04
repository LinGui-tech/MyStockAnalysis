import React from 'react';
import { FixedSizeList as List } from 'react-window';

/**
 * Virtualized Stock Table Row Component
 */
const StockRow = ({ index, style, data }) => {
  const stock = data[index];

  return (
    <div style={style} className="flex border-b border-gray-800 hover:bg-gray-800 transition">
      <div className="px-4 py-3 text-sm font-semibold text-yellow-400 w-32 flex items-center">
        {stock.symbol}
      </div>
      <div className="px-4 py-3 text-sm text-gray-300 flex-1 flex items-center">
        {stock.name}
      </div>
      <div className="px-4 py-3 text-sm text-right font-semibold text-white w-24 flex items-center justify-end">
        ${stock.price > 0 ? stock.price.toFixed(2) : 'N/A'}
      </div>
      <div className={`px-4 py-3 text-sm text-right font-semibold w-20 flex items-center justify-end ${stock.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
        {stock.change !== null && stock.change !== undefined && stock.change !== 0 ? (
          <>
            {stock.change >= 0 ? '↗ +' : '↘ '}{stock.change.toFixed(2)}
          </>
        ) : (
          <span className="text-gray-500">-</span>
        )}
      </div>
      <div className={`px-4 py-3 text-sm text-right font-semibold w-20 flex items-center justify-end ${stock.changePercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
        {stock.changePercent !== null && stock.changePercent !== undefined && stock.changePercent !== 0 ? (
          <>{stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%</>
        ) : (
          <span className="text-gray-500">-</span>
        )}
      </div>
      <div className="px-4 py-3 text-sm text-right text-gray-300 w-32 flex items-center justify-end">
        {stock.volume > 0 ? stock.volume.toLocaleString() : <span className="text-gray-500">-</span>}
      </div>
      <div className="px-4 py-3 text-sm w-36 flex items-center">
        <span className="px-2 py-1 bg-yellow-400 text-gray-950 rounded text-xs font-semibold">
          {stock.sector || 'N/A'}
        </span>
      </div>
      <div className="px-4 py-3 text-center w-20 flex items-center justify-center">
        <button
          onClick={() => {
            // Handle view action - will be passed as prop
            window.dispatchEvent(new CustomEvent('viewStock', { detail: stock.symbol }));
          }}
          className="text-yellow-400 font-semibold hover:text-yellow-300 text-sm"
        >
          View
        </button>
      </div>
    </div>
  );
};

export default StockRow;
