export interface Shop {
  id?: number;
  name: string;
  owner: string;
  location: string;
  created_at?: string;
}

export interface Item {
  id?: number;
  shop: number;
  name_am: string;
  name_en: string;
  category: string;
  unit: string;
  current_stock: number;
  last_cost_price?: string | null;
  created_at?: string;
}

export interface Purchase {
  id?: number;
  item: number;
  quantity: number;
  cost_price: string;
  total_cost?: string | null;
  distributor_name?: string | null;
  date?: string;
}

export interface Sale {
  id?: number;
  item: number;
  quantity: number;
  sell_price: string;
  total_price?: string | null;
  profit?: string | null;
  date?: string;
  recorded_by?: string | null;
}

export interface MarketPriceObservation {
  id?: number;
  item: number;
  observed_price: string;
  source: 'self' | 'peer';
  previous_price?: string | null;
  direction?: 'up' | 'down' | 'same';
  availability?: 'available' | 'scarce' | 'disappeared';
  date?: string;
}

export interface PriceSuggestion {
  id?: number;
  item: number;
  cost_price_used: string;
  market_price_used?: string | null;
  target_margin?: string | null;
  suggested_price: string;
  method: 'rule_based' | 'ml';
  date?: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface DailySummary {
  date: string;
  items_sold: number;
  total_profit: string;
}

export interface DashboardSummary {
  today_profit: string;
  today_items_sold: number;
  low_stock_count: number;
  past_days: DailySummary[];
}
