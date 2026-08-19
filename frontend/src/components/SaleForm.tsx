import React, { useState } from 'react';
import type { Item, Sale } from '../types/models';
import { createSale } from '../lib/api';
import { ShoppingCart, CheckCircle, Loader2 } from 'lucide-react';

interface SaleFormProps {
  items: Item[];
  onSaleCompleted: () => void;
}

export const SaleForm: React.FC<SaleFormProps> = ({ items, onSaleCompleted }) => {
  const [selectedItemId, setSelectedItemId] = useState<number | ''>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [sellPrice, setSellPrice] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSaleResult, setLastSaleResult] = useState<Sale | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemId) {
      setError('Please select an item to sell.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const sale = await createSale({
        item: Number(selectedItemId),
        quantity: Number(quantity),
        sell_price: sellPrice,
      });

      setLastSaleResult(sale);
      setQuantity(1);
      setSellPrice('');
      onSaleCompleted();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data ? JSON.stringify(err.response.data) : 'Failed to record sale');
    } finally {
      setLoading(false);
    }
  };

  const selectedItem = items.find((i) => i.id === Number(selectedItemId));

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 sm:p-6 shadow-md mb-6 space-y-4">
      <h3 className="text-lg font-semibold text-white flex items-center gap-2">
        <ShoppingCart className="w-5 h-5 text-emerald-400" />
        Record New Sale
      </h3>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {lastSaleResult && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-4 rounded-xl space-y-1">
          <div className="flex items-center gap-2 font-semibold text-emerald-400">
            <CheckCircle className="w-5 h-5" />
            Sale Recorded Successfully!
          </div>
          <div className="text-sm grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-emerald-500/20">
            <div>
              Total Price: <strong className="text-white">{lastSaleResult.total_price} ETB</strong>
            </div>
            <div>
              Profit Calculated:{' '}
              <strong className="text-emerald-400">{lastSaleResult.profit} ETB</strong>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Select Item *</label>
          <select
            required
            value={selectedItemId}
            onChange={(e) => {
              const id = e.target.value ? Number(e.target.value) : '';
              setSelectedItemId(id);
              setLastSaleResult(null);
            }}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:ring-2 focus:ring-emerald-500 outline-none"
          >
            <option value="">-- Select an item --</option>
            {items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name_en} ({item.name_am}) — Stock: {item.current_stock} {item.unit}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Quantity *</label>
            <input
              type="number"
              required
              min="1"
              max={selectedItem ? selectedItem.current_stock : undefined}
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Sell Price per Unit (ETB) *</label>
            <input
              type="number"
              step="0.01"
              required
              value={sellPrice}
              onChange={(e) => setSellPrice(e.target.value)}
              placeholder="e.g. 150.00"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !selectedItemId}
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Record Sale'}
        </button>
      </form>
    </div>
  );
};
