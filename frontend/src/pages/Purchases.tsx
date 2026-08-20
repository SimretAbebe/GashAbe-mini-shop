import React, { useState, useEffect } from 'react';
import { getPurchases, getItems, createPurchase } from '../lib/api';
import type { Purchase, Item } from '../types/models';
import { Loader2, CheckCircle2 } from 'lucide-react';

export const PurchasesPage: React.FC = () => {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [selectedItemId, setSelectedItemId] = useState<number | ''>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [costPrice, setCostPrice] = useState<string>('');
  const [distributorName, setDistributorName] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [purchasesData, itemsData] = await Promise.all([getPurchases(), getItems()]);
      setPurchases(purchasesData);
      setItems(itemsData);
    } catch (err) {
      console.error('Failed to load purchases data:', err);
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
        setCostPrice(item.last_cost_price);
      } else {
        setCostPrice('');
      }
    } else {
      setCostPrice('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemId) {
      setError('እባክዎ እቃ ይምረጡ · Please select an item');
      return;
    }
    if (!quantity || quantity <= 0) {
      setError('እባክዎ ትክክለኛ ብዛት ያስገቡ · Please enter a valid quantity');
      return;
    }
    if (!costPrice || parseFloat(costPrice) <= 0) {
      setError('እባክዎ የገዙበትን ዋጋ ያስገቡ · Please enter a valid cost price');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const payload: {
        item: number;
        quantity: number;
        cost_price: string;
        distributor_name?: string;
      } = {
        item: Number(selectedItemId),
        quantity: Number(quantity),
        cost_price: costPrice,
      };

      if (distributorName.trim()) {
        payload.distributor_name = distributorName.trim();
      }

      const newPurchase = await createPurchase(payload);

      // Add new purchase to top of list
      setPurchases((prev) => [newPurchase, ...prev]);

      const itemObj = items.find((i) => i.id === Number(selectedItemId));
      const itemName = itemObj ? `${itemObj.name_am} · ${itemObj.name_en}` : 'Item';
      setSuccessMessage(`ተመዝግቧል! ${itemName} — ${newPurchase.total_cost || (Number(quantity) * parseFloat(costPrice)).toFixed(2)} ETB`);

      // Reset form fields
      setSelectedItemId('');
      setQuantity(1);
      setCostPrice('');
      setDistributorName('');

      // Refresh items to update stock/last_cost_price
      const updatedItems = await getItems();
      setItems(updatedItems);
    } catch (err: any) {
      console.error('Error recording purchase:', err);
      setError(err.response?.data ? JSON.stringify(err.response.data) : 'አልተመዘገበም · Failed to save purchase');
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
          What did you buy? · ምን ገዙ?
        </h1>
        <p className="text-sm font-semibold text-gray-600">
          Record new stock from the distributor · ከአከፋፋይ የገዙትን ያክሉ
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

          {/* 3. Cost Price */}
          <div>
            <label className="block font-bold text-sm text-gray-900 mb-1.5">
              Price you paid each · በስንት ገዙ
            </label>
            <input
              type="number"
              step="0.01"
              required
              placeholder="0.00"
              value={costPrice}
              onChange={(e) => setCostPrice(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg px-3.5 h-12 text-base text-gray-900 focus:outline-none focus:border-black transition-colors"
            />
          </div>

          {/* 4. Distributor (Optional) */}
          <div>
            <label className="block font-bold text-sm text-gray-900 mb-1.5">
              Distributor (optional) · አከፋፋይ
            </label>
            <input
              type="text"
              placeholder="e.g. Merkato Wholesaler"
              value={distributorName}
              onChange={(e) => setDistributorName(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg px-3.5 h-12 text-base text-gray-900 focus:outline-none focus:border-black transition-colors"
            />
          </div>

          {/* Full-width Black Save Button */}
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

      {/* Recent Purchases List Section */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-2xs space-y-3">
        <h2 className="text-base font-bold text-gray-900">
          Recent purchases · የቅርብ ጊዜ ግዢዎች
        </h2>

        {loading ? (
          <div className="py-6 text-center text-xs text-gray-400">Loading purchase history...</div>
        ) : purchases.length === 0 ? (
          <div className="py-6 text-center text-xs text-gray-500 italic">
            No purchases recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {purchases.map((purchase, idx) => {
              const info = getItemLabel(purchase.item);
              const costEach = parseFloat(purchase.cost_price || '0');
              const totalCost = purchase.total_cost
                ? parseFloat(purchase.total_cost)
                : purchase.quantity * costEach;

              return (
                <div key={purchase.id || idx} className="py-3 flex justify-between items-center text-sm">
                  <div>
                    <div className="font-bold text-gray-900">{info.name}</div>
                    <div className="text-xs text-gray-500 mt-0.5 flex flex-wrap gap-2 items-center">
                      <span>{purchase.quantity} {info.unit} · {costEach.toFixed(2)} ETB each</span>
                      {purchase.distributor_name && (
                        <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-[11px] font-medium border border-gray-200">
                          {purchase.distributor_name}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono font-bold text-gray-900 text-base">
                      {totalCost.toFixed(2)} ETB
                    </div>
                    {purchase.date && (
                      <div className="text-xs text-gray-400 mt-0.5">
                        {purchase.date}
                      </div>
                    )}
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
