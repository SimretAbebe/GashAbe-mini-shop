import React, { useState, useEffect } from 'react';
import { getMarketPrices, getItems, createMarketPrice } from '../lib/api';
import type { MarketPriceObservation, Item } from '../types/models';
import { Loader2, CheckCircle2, TrendingUp, TrendingDown, Minus } from 'lucide-react';

export const MarketPricesPage: React.FC = () => {
  const [marketPrices, setMarketPrices] = useState<MarketPriceObservation[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [selectedItemId, setSelectedItemId] = useState<number | ''>('');
  const [observedPrice, setObservedPrice] = useState<string>('');
  const [source, setSource] = useState<'self' | 'peer'>('self');
  const [availability, setAvailability] = useState<'available' | 'scarce' | 'disappeared'>('available');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pricesData, itemsData] = await Promise.all([getMarketPrices(), getItems()]);
      setMarketPrices(pricesData);
      setItems(itemsData);
    } catch (err) {
      console.error('Failed to load market prices data:', err);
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
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemId) {
      setError('እባክዎ እቃ ይምረጡ · Please select an item');
      return;
    }
    if (!observedPrice || parseFloat(observedPrice) <= 0) {
      setError('እባክዎ ያዩትን ዋጋ ያስገቡ · Please enter a valid price');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const newObs = await createMarketPrice({
        item: Number(selectedItemId),
        observed_price: observedPrice,
        source,
        availability,
      });

      // Prepend to list
      setMarketPrices((prev) => [newObs, ...prev]);

      const itemObj = items.find((i) => i.id === Number(selectedItemId));
      const itemName = itemObj ? `${itemObj.name_am} · ${itemObj.name_en}` : 'Item';
      setSuccessMessage(`ተመዝግቧል! ${itemName} — ${newObs.observed_price} ETB`);

      // Reset price field
      setObservedPrice('');
    } catch (err: any) {
      console.error('Error recording market price:', err);
      setError(err.response?.data ? JSON.stringify(err.response.data) : 'አልተመዘገበም · Failed to save market price');
    } finally {
      setSubmitting(false);
    }
  };

  const getItemLabel = (itemId: number) => {
    const item = items.find((i) => i.id === itemId);
    if (!item) return `Item #${itemId}`;
    return `${item.name_am} · ${item.name_en}`;
  };

  // Filter list by selected item if an item is selected, otherwise show all recent
  const displayedObservations = selectedItemId
    ? marketPrices.filter((obs) => obs.item === Number(selectedItemId))
    : marketPrices;

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-2">
      {/* Title & Subtitle */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
          What's the price elsewhere? · ሌላ ቦታ ዋጋው ስንት ነው?
        </h1>
        <p className="text-sm font-semibold text-gray-600">
          Record prices you saw or heard about · ያዩትን ወይም የሰሙትን ዋጋ ያክሉ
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

          {/* 2. Price you saw */}
          <div>
            <label className="block font-bold text-sm text-gray-900 mb-1.5">
              Price you saw · ያዩት ዋጋ
            </label>
            <input
              type="number"
              step="0.01"
              required
              placeholder="0.00"
              value={observedPrice}
              onChange={(e) => setObservedPrice(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg px-3.5 h-12 text-base text-gray-900 focus:outline-none focus:border-black transition-colors"
            />
          </div>

          {/* 3. How did you find out? (2 Large Tap Buttons) */}
          <div>
            <label className="block font-bold text-sm text-gray-900 mb-1.5">
              How did you find out? · እንዴት አወቁ?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setSource('self')}
                className={`h-12 px-3 rounded-lg border text-sm font-semibold transition-all flex items-center justify-center cursor-pointer ${
                  source === 'self'
                    ? 'bg-black text-white border-black shadow-2xs'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                I checked myself · ራሴ አየሁ
              </button>

              <button
                type="button"
                onClick={() => setSource('peer')}
                className={`h-12 px-3 rounded-lg border text-sm font-semibold transition-all flex items-center justify-center cursor-pointer ${
                  source === 'peer'
                    ? 'bg-black text-white border-black shadow-2xs'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                A shopkeeper told me · ሌላ ሱቅ ባለቤት ነገረኝ
              </button>
            </div>
          </div>

          {/* 4. Is it still available? (3 Tap Buttons) */}
          <div>
            <label className="block font-bold text-sm text-gray-900 mb-1.5">
              Is it still available? · አሁንም አለ?
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setAvailability('available')}
                className={`h-12 px-2.5 rounded-lg border text-xs sm:text-sm font-semibold transition-all flex items-center justify-center text-center cursor-pointer ${
                  availability === 'available'
                    ? 'bg-black text-white border-black shadow-2xs'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                Yes · አዎ
              </button>

              <button
                type="button"
                onClick={() => setAvailability('scarce')}
                className={`h-12 px-2.5 rounded-lg border text-xs sm:text-sm font-semibold transition-all flex items-center justify-center text-center cursor-pointer ${
                  availability === 'scarce'
                    ? 'bg-black text-white border-black shadow-2xs'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                Getting hard to find · አልፎ አልፎ
              </button>

              <button
                type="button"
                onClick={() => setAvailability('disappeared')}
                className={`h-12 px-2.5 rounded-lg border text-xs sm:text-sm font-semibold transition-all flex items-center justify-center text-center cursor-pointer ${
                  availability === 'disappeared'
                    ? 'bg-black text-white border-black shadow-2xs'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                Gone · የለም
              </button>
            </div>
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

      {/* Observations Section */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">
            {selectedItemId
              ? `Observations for selected item · የዚህ እቃ የገበያ ዋጋዎች`
              : `Recent observations · የቅርብ ጊዜ የገበያ ዋጋዎች`}
          </h2>
          {selectedItemId && (
            <button
              onClick={() => setSelectedItemId('')}
              className="text-xs text-gray-500 hover:text-gray-900 underline cursor-pointer"
            >
              Show all items
            </button>
          )}
        </div>

        {loading ? (
          <div className="py-6 text-center text-xs text-gray-400">Loading market prices...</div>
        ) : displayedObservations.length === 0 ? (
          <div className="py-6 text-center text-xs text-gray-500 italic">
            {selectedItemId ? 'No market price observations logged for this item yet.' : 'No observations logged yet.'}
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {displayedObservations.map((obs, idx) => {
              const itemName = getItemLabel(obs.item);
              const priceNum = parseFloat(obs.observed_price || '0');

              return (
                <div key={obs.id || idx} className="py-3 flex justify-between items-center text-sm">
                  <div className="space-y-1">
                    <div className="font-bold text-gray-900">{itemName}</div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                      <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded font-medium border border-gray-200">
                        {obs.source === 'self' ? 'Self check · ራሴ' : 'Shopkeeper · ባለሱቅ'}
                      </span>

                      {obs.availability && (
                        <span
                          className={`px-2 py-0.5 rounded font-medium text-[11px] ${
                            obs.availability === 'available'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : obs.availability === 'scarce'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-red-50 text-red-700 border border-red-200'
                          }`}
                        >
                          {obs.availability === 'available'
                            ? 'Available · አለ'
                            : obs.availability === 'scarce'
                            ? 'Scarce · አልፎ አልፎ'
                            : 'Gone · የለም'}
                        </span>
                      )}

                      {obs.date && <span className="text-gray-400">{obs.date}</span>}
                    </div>
                  </div>

                  <div className="text-right flex items-center gap-2">
                    {/* Direction indicator badge */}
                    <div
                      className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-bold ${
                        obs.direction === 'up'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : obs.direction === 'down'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-gray-100 text-gray-600 border border-gray-200'
                      }`}
                    >
                      {obs.direction === 'up' && <TrendingUp className="w-3.5 h-3.5 stroke-[2.5]" />}
                      {obs.direction === 'down' && <TrendingDown className="w-3.5 h-3.5 stroke-[2.5]" />}
                      {(!obs.direction || obs.direction === 'same') && <Minus className="w-3.5 h-3.5 stroke-[2.5]" />}
                      <span className="capitalize">{obs.direction || 'same'}</span>
                    </div>

                    <div className="font-mono font-bold text-gray-900 text-base">
                      {priceNum.toFixed(2)} ETB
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
