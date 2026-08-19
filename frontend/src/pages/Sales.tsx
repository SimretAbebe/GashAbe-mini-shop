import React, { useState, useEffect } from 'react';
import { getSales, getItems, createSale } from '../lib/api';
import type { Sale, Item } from '../types/models';
import { Loader2, CheckCircle2 } from 'lucide-react';

export const SalesPage: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [selectedItemId, setSelectedItemId] = useState<number | ''>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [sellPrice, setSellPrice] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [salesData, itemsData] = await Promise.all([getSales(), getItems()]);
      setSales(salesData);
      setItems(itemsData);
    } catch (err) {
      console.error('Failed to load sales data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleItemChange = (itemId: number | '') => {
    setSelectedItemId(itemId);
    setError(null);
    setSuccessMessage(null);
    if (itemId) {
      const item = items.find((i) => i.id === itemId);
      if (item && item.last_cost_price) {
        setSellPrice(item.last_cost_price);
      } else {
        setSellPrice('');
      }
    } else {
      setSellPrice('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemId) {
      setError('እባክዎ እቃ ይምረጡ · Please select an item');
      return;
    }
    if (!sellPrice || parseFloat(sellPrice) <= 0) {
      setError('እባክዎ ዋጋ ያስገቡ · Please enter a valid price');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const newSale = await createSale({
        item: Number(selectedItemId),
        quantity: Number(quantity),
        sell_price: sellPrice,
      });

      // Add new sale to top of list
      setSales((prev) => [newSale, ...prev]);

      const itemObj = items.find((i) => i.id === Number(selectedItemId));
      const itemName = itemObj ? `${itemObj.name_am} · ${itemObj.name_en}` : 'Item';
      setSuccessMessage(`ተመዝግቧል! ${itemName} — ${newSale.total_price} ETB (+${newSale.profit} ETB)`);

      // Reset form fields
      setSelectedItemId('');
      setQuantity(1);
      setSellPrice('');

      // Refresh items to update stock
      const updatedItems = await getItems();
      setItems(updatedItems);
    } catch (err: any) {
      console.error('Error recording sale:', err);
      setError(err.response?.data ? JSON.stringify(err.response.data) : 'አልተመዘገበም · Failed to save sale');
    } finally {
      setSubmitting(false);
    }
  };

  const getItemLabel = (itemId: number) => {
    const item = items.find((i) => i.id === itemId);
    if (!item) return { name: `Item #${itemId}`, unit: '' };
    return {
      name: `${item.name_am} · ${item.name_en}`,
      unit: item.unit,
    };
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-2">
      {/* Title & Subtitle */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
          What did you sell? · ምን ሸጡ?
        </h1>
        <p className="text-sm font-semibold text-gray-600">
          Add each item you sold today · ዛሬ የሸጡትን ያክሉ
        </p>
      </div>

      {/* Form Container */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 sm:p-6 shadow-2xs space-y-5">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-3.5 rounded-lg text-sm font-medium">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-lg text-sm font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 1. Item Selection */}
          <div>
            <label className="block font-bold text-sm text-gray-900 mb-1.5">
              Item · እቃ
            </label>
            <select
              required
              value={selectedItemId}
              onChange={(e) => handleItemChange(e.target.value ? Number(e.target.value) : '')}
              className="w-full bg-white border border-gray-300 rounded-lg px-3.5 h-12 text-base text-gray-900 focus:outline-none focus:border-black transition-colors"
            >
              <option value="">-- ይምረጡ · Select item --</option>
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name_am} · {item.name_en}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Quantity */}
          <div>
            <label className="block font-bold text-sm text-gray-900 mb-1.5">
              How many? · ስንት?
            </label>
            <input
              type="number"
              required
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              className="w-full bg-white border border-gray-300 rounded-lg px-3.5 h-12 text-base text-gray-900 focus:outline-none focus:border-black transition-colors"
            />
          </div>

          {/* 3. Sell Price */}
          <div>
            <label className="block font-bold text-sm text-gray-900 mb-1.5">
              Price you sold each for · በስንት ሸጡ
            </label>
            <input
              type="number"
              step="0.01"
              required
              placeholder="0.00"
              value={sellPrice}
              onChange={(e) => setSellPrice(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg px-3.5 h-12 text-base text-gray-900 focus:outline-none focus:border-black transition-colors"
            />
          </div>

          {/* 4. Full-width Black Save Button */}
          <button
            type="submit"
            disabled={submitting || !selectedItemId}
            className="w-full bg-black hover:bg-gray-800 text-white font-bold h-12 rounded-lg text-base transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-40"
          >
            {submitting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <span>Save · አስቀምጥ</span>
            )}
          </button>
        </form>
      </div>

      {/* Sold Today List Section */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-2xs space-y-3">
        <h2 className="text-base font-bold text-gray-900">
          Sold today · ዛሬ የተሸጡ
        </h2>

        {loading ? (
          <div className="py-6 text-center text-xs text-gray-400">Loading sales history...</div>
        ) : sales.length === 0 ? (
          <div className="py-6 text-center text-xs text-gray-500 italic">
            No sales logged today yet.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {sales.map((sale, idx) => {
              const info = getItemLabel(sale.item);
              const profitNum = parseFloat(sale.profit || '0');
              return (
                <div key={sale.id || idx} className="py-3 flex justify-between items-center text-sm">
                  <div>
                    <div className="font-bold text-gray-900">{info.name}</div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {sale.quantity} {info.unit} · {sale.sell_price} ETB each
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono font-bold text-gray-900 text-base">
                      {sale.total_price} ETB
                    </div>
                    <div className="font-mono font-bold text-emerald-600 text-xs mt-0.5">
                      +{profitNum >= 0 ? profitNum.toFixed(2) : profitNum} ETB
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
