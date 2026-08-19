import React, { useState, useEffect } from 'react';
import { createItem, getShops, createShop } from '../lib/api';
import { Plus, Loader2 } from 'lucide-react';

interface ItemFormProps {
  onItemAdded: () => void;
}

export const ItemForm: React.FC<ItemFormProps> = ({ onItemAdded }) => {
  const [nameAm, setNameAm] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [category, setCategory] = useState('');
  const [unit, setUnit] = useState('pcs');
  const [currentStock, setCurrentStock] = useState<number>(0);
  const [shopId, setShopId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    fetchOrCreateDefaultShop();
  }, []);

  const fetchOrCreateDefaultShop = async () => {
    try {
      let fetchedShops = await getShops();
      if (fetchedShops.length === 0) {
        const defaultShop = await createShop({
          name: "Gash Abe Shop",
          owner: "Gash Abe",
          location: "Addis Ababa",
        });
        fetchedShops = [defaultShop];
      }
      if (fetchedShops[0]?.id) {
        setShopId(fetchedShops[0].id);
      }
    } catch (err: unknown) {
      console.error('Failed to load shop:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopId) {
      setError('Please select or create a shop first.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await createItem({
        shop: shopId,
        name_am: nameAm,
        name_en: nameEn,
        category: category,
        unit: unit,
        current_stock: Number(currentStock),
      });
      setNameAm('');
      setNameEn('');
      setCategory('');
      setUnit('pcs');
      setCurrentStock(0);
      setIsOpen(false);
      onItemAdded();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data ? JSON.stringify(err.response.data) : 'Failed to create item');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <div className="flex justify-between items-center bg-white border border-gray-200 rounded-lg p-4 shadow-2xs">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Inventory Items</h3>
          <p className="text-xs text-gray-500 mt-0.5">Manage stock levels, categories, and items</p>
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="bg-black hover:bg-gray-800 text-white font-medium text-xs px-3.5 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New item</span>
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-lg p-4 sm:p-5 shadow-2xs space-y-4">
      <div className="flex justify-between items-center border-b border-gray-200 pb-3">
        <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
          <Plus className="w-4 h-4 text-gray-700" />
          Add new item
        </h3>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="text-xs text-gray-500 hover:text-gray-900 cursor-pointer"
        >
          Cancel
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-xs">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1">English name *</label>
          <input
            type="text"
            required
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            placeholder="e.g. Sugar"
            className="w-full bg-white border border-gray-300 rounded-lg p-2 text-xs text-gray-900 focus:outline-none focus:border-black"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1">Amharic name * (ስም)</label>
          <input
            type="text"
            required
            value={nameAm}
            onChange={(e) => setNameAm(e.target.value)}
            placeholder="ምሳሌ፡ ስኳር"
            className="w-full bg-white border border-gray-300 rounded-lg p-2 text-xs text-gray-900 focus:outline-none focus:border-black"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Category *</label>
          <input
            type="text"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. Groceries"
            className="w-full bg-white border border-gray-300 rounded-lg p-2 text-xs text-gray-900 focus:outline-none focus:border-black"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1">Unit *</label>
          <input
            type="text"
            required
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="kg, pcs, liters..."
            className="w-full bg-white border border-gray-300 rounded-lg p-2 text-xs text-gray-900 focus:outline-none focus:border-black"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1">Initial stock *</label>
          <input
            type="number"
            required
            min="0"
            value={currentStock}
            onChange={(e) => setCurrentStock(parseInt(e.target.value) || 0)}
            className="w-full bg-white border border-gray-300 rounded-lg p-2 text-xs text-gray-900 focus:outline-none focus:border-black"
          />
        </div>
      </div>

      <div className="flex gap-2 justify-end pt-2 border-t border-gray-100">
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="bg-black hover:bg-gray-800 text-white font-medium px-4 py-2 rounded-lg text-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Save item'}
        </button>
      </div>
    </form>
  );
};
