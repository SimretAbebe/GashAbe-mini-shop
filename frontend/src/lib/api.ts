import axios from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';
import type { Item, Sale, Shop, AuthTokens, DashboardSummary, Purchase, MarketPriceObservation } from '../types/models';

const API_BASE_URL = 'http://localhost:8000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT access token to every request automatically
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error: unknown) => {
  return Promise.reject(error);
});

// Authentication API calls
export const login = async (username: string, password: string): Promise<AuthTokens> => {
  const response = await axios.post<AuthTokens>(`${API_BASE_URL}/auth/login/`, {
    username,
    password,
  });
  if (response.data.access) {
    localStorage.setItem('access_token', response.data.access);
    localStorage.setItem('refresh_token', response.data.refresh);
  }
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
};

export const isAuthenticated = (): boolean => {
  return !!localStorage.getItem('access_token');
};

// Item API calls
export const getItems = async (): Promise<Item[]> => {
  const response = await api.get<Item[]>('/items/');
  return response.data;
};

export const createItem = async (itemData: Omit<Item, 'id' | 'created_at' | 'last_cost_price'>): Promise<Item> => {
  const response = await api.post<Item>('/items/', itemData);
  return response.data;
};

// Purchase API calls
export const getPurchases = async (): Promise<Purchase[]> => {
  const response = await api.get<Purchase[]>('/purchases/');
  return response.data;
};

export const createPurchase = async (purchaseData: {
  item: number;
  quantity: number;
  cost_price: string;
  distributor_name?: string;
}): Promise<Purchase> => {
  const response = await api.post<Purchase>('/purchases/', purchaseData);
  return response.data;
};

// Market Price Observation API calls
export const getMarketPrices = async (): Promise<MarketPriceObservation[]> => {
  const response = await api.get<MarketPriceObservation[]>('/market-prices/');
  return response.data;
};

export const createMarketPrice = async (marketPriceData: {
  item: number;
  observed_price: string;
  source: 'self' | 'peer';
  availability: 'available' | 'scarce' | 'disappeared';
}): Promise<MarketPriceObservation> => {
  const response = await api.post<MarketPriceObservation>('/market-prices/', marketPriceData);
  return response.data;
};

// Sale API calls
export const getSales = async (): Promise<Sale[]> => {
  const response = await api.get<Sale[]>('/sales/');
  return response.data;
};

export const createSale = async (saleData: { item: number; quantity: number; sell_price: string }): Promise<Sale> => {
  const response = await api.post<Sale>('/sales/', saleData);
  return response.data;
};

// Shop API calls
export const getShops = async (): Promise<Shop[]> => {
  const response = await api.get<Shop[]>('/shops/');
  return response.data;
};

export const createShop = async (shopData: Omit<Shop, 'id' | 'created_at'>): Promise<Shop> => {
  const response = await api.post<Shop>('/shops/', shopData);
  return response.data;
};

// Dashboard Summary API call
export const getDashboardSummary = async (): Promise<DashboardSummary> => {
  const response = await api.get<DashboardSummary>('/dashboard/summary/');
  return response.data;
};

