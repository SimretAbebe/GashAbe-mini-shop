import React from 'react';
import type { Sale, Item } from '../types/models';
import { TrendingUp, Calendar, DollarSign } from 'lucide-react';

interface SaleListProps {
  sales: Sale[];
  items: Item[];
  loading: boolean;
}

export const SaleList: React.FC<SaleListProps> = ({ sales, items, loading }) => {
  if (loading) {
    return (
      <div className="flex justify-center p-8 text-slate-400">
        <span className="animate-pulse">Loading recent sales...</span>
      </div>
    );
  }

  if (sales.length === 0) {
    return (
      <div className="text-center p-8 bg-slate-800/50 border border-slate-700/50 rounded-xl text-slate-400">
        No sales recorded yet. Use the form above to log your first sale!
      </div>
    );
  }

  const getItemName = (itemId: number) => {
    const item = items.find((i) => i.id === itemId);
    return item ? `${item.name_en} (${item.name_am})` : `Item #${itemId}`;
  };

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
        <TrendingUp className="w-5 h-5 text-emerald-400" />
        Recent Sales ({sales.length})
      </h3>

      <div className="space-y-3">
        {sales.map((sale) => (
          <div
            key={sale.id}
            className="bg-slate-800 border border-slate-700 rounded-xl p-4 shadow-sm hover:border-slate-600 transition-colors"
          >
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-bold text-white text-base">
                  {getItemName(sale.item)}
                </h4>
                <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                  <span>Qty: <strong className="text-slate-200">{sale.quantity}</strong></span>
                  <span>Unit Price: <strong className="text-slate-200">{sale.sell_price} ETB</strong></span>
                </div>
              </div>

              <div className="text-right">
                <div className="text-sm font-bold text-emerald-400 flex items-center justify-end gap-0.5">
                  <DollarSign className="w-4 h-4" />
                  {sale.total_price} ETB
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Profit:{' '}
                  <span className={`font-semibold ${
                    Number(sale.profit || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}>
                    {sale.profit} ETB
                  </span>
                </div>
              </div>
            </div>

            {sale.date && (
              <div className="border-t border-slate-700/60 pt-2 mt-3 flex justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-slate-500" />
                  {sale.date}
                </span>
                {sale.recorded_by && <span>By: {sale.recorded_by}</span>}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
