import React from 'react';
import type { Item } from '../types/models';

interface ItemListProps {
  items: Item[];
  loading: boolean;
}

export const ItemList: React.FC<ItemListProps> = ({ items, loading }) => {
  if (loading) {
    return (
      <div className="flex justify-center p-8 text-xs text-gray-400">
        Loading inventory items...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center p-8 bg-white border border-gray-200 rounded-lg text-xs text-gray-400 italic">
        No items in inventory.
      </div>
    );
  }

  return (
    <div className="border border-gray-200 rounded-lg bg-white overflow-hidden shadow-2xs">
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50/50 flex justify-between items-center">
        <span className="text-xs font-semibold text-gray-900 uppercase tracking-wider">
          Items inventory ({items.length})
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse min-w-[500px]">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/50 text-gray-500 text-xs font-medium uppercase tracking-wider">
              <th className="py-2.5 px-4">Item</th>
              <th className="py-2.5 px-4">Category</th>
              <th className="py-2.5 px-4 text-right">Stock</th>
              <th className="py-2.5 px-4 text-right">Last cost price</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-gray-900">
            {items.map((item) => {
              const isLowStock = item.current_stock <= 5;
              return (
                <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="py-3 px-4">
                    <span className="font-medium text-gray-900">{item.name_am}</span>
                    <span className="text-xs text-gray-500 ml-1.5">· {item.name_en}</span>
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-500">
                    {item.category}
                  </td>
                  <td className="py-3 px-4 text-xs text-right font-mono">
                    <span className={isLowStock ? 'text-red-600 font-semibold' : 'text-gray-900'}>
                      {item.current_stock} {item.unit}
                    </span>
                    {isLowStock && (
                      <span className="ml-1 text-[10px] text-red-600 border border-red-200 bg-red-50 px-1 py-0.2 rounded">
                        low stock
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs text-right font-mono text-gray-600">
                    {item.last_cost_price ? `${item.last_cost_price} ETB` : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
