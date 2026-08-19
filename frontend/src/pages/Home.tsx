import React, { useEffect, useState } from 'react';
import { getDashboardSummary } from '../lib/api';
import type { DashboardSummary } from '../types/models';
import { Store, Plus, Package, Calendar } from 'lucide-react';

interface HomeProps {
  onNavigate: (page: 'sales' | 'items') => void;
}

export const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getDashboardSummary();
        setSummary(data);
      } catch (err) {
        console.error('Failed to load dashboard summary:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const todayProfitNum = summary ? parseFloat(summary.today_profit) : 0;

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-2">
      {/* 1. Welcome Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex p-3 bg-white text-gray-900 border border-gray-200 rounded-2xl mb-1 shadow-2xs">
          <Store className="w-8 h-8 stroke-[1.75]" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Gash Abe Shop</h1>
          <p className="text-sm font-semibold text-gray-700 mt-1">
            እንኳን ደህና መጡ · Welcome back
          </p>
        </div>
      </div>

      {/* 2. Two Stat Cards Side by Side */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Today's Profit (Solid Black Focal Card) */}
        <div className="bg-black text-[#faf9f7] rounded-xl p-5 sm:p-6 border border-black shadow-md space-y-2">
          <span className="block text-xs font-bold uppercase tracking-wider text-gray-300">
            Today's profit · ዛሬ ትርፍ
          </span>
          {loading ? (
            <div className="h-9 bg-gray-800 animate-pulse rounded w-24"></div>
          ) : (
            <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400 tracking-tight">
              +{todayProfitNum.toFixed(2)} ETB
            </div>
          )}
        </div>

        {/* Items Sold Today (Warm Off-white Card) */}
        <div className="bg-[#faf9f7] text-gray-900 rounded-xl p-5 sm:p-6 border border-gray-200 shadow-2xs space-y-2">
          <span className="block text-xs font-bold uppercase tracking-wider text-gray-600">
            Items sold today
          </span>
          {loading ? (
            <div className="h-9 bg-gray-200 animate-pulse rounded w-16"></div>
          ) : (
            <div className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
              {summary?.today_items_sold ?? 0}
            </div>
          )}
        </div>
      </div>

      {/* 3. Two Action Buttons Side by Side */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={() => onNavigate('sales')}
          className="w-full bg-black hover:bg-gray-800 text-white font-bold h-12 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 border border-black cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>+ Sell an item</span>
        </button>

        <button
          onClick={() => onNavigate('items')}
          className="w-full bg-white hover:bg-gray-50 text-gray-900 border border-gray-300 font-bold h-12 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
        >
          <Package className="w-4 h-4 text-gray-700" />
          <span>Inventory</span>
        </button>
      </div>

      {/* 4. Past Days Section */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 shadow-2xs space-y-3">
        <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-600" />
          Past days · ያለፉ ቀናት
        </h2>

        {loading ? (
          <div className="space-y-2 py-4">
            <div className="h-10 bg-gray-100 animate-pulse rounded-lg"></div>
            <div className="h-10 bg-gray-100 animate-pulse rounded-lg"></div>
          </div>
        ) : !summary || summary.past_days.length === 0 ? (
          <p className="text-xs text-gray-500 py-3 text-center italic">No past sales data recorded yet.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {summary.past_days.map((day) => {
              const profitNum = parseFloat(day.total_profit);
              return (
                <div key={day.date} className="py-3 flex justify-between items-center text-sm">
                  <div>
                    <div className="font-bold text-gray-900">{day.date}</div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {day.items_sold} {day.items_sold === 1 ? 'item' : 'items'} sold
                    </div>
                  </div>

                  <div className="text-right font-mono font-bold text-emerald-600 text-sm sm:text-base">
                    +{profitNum.toFixed(2)} ETB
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
