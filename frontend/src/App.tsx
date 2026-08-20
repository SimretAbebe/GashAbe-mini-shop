import { useState, useEffect } from 'react';
import { login, logout, isAuthenticated } from './lib/api';
import { Home } from './pages/Home';
import { ItemsPage } from './pages/Items';
import { SalesPage } from './pages/Sales';
import { PurchasesPage } from './pages/Purchases';
import { MarketPricesPage } from './pages/MarketPrices';
import { Store, LogOut, Loader2 } from 'lucide-react';

export function App() {
  const [authed, setAuthed] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'home' | 'sales' | 'purchases' | 'market-prices' | 'items'>('home');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  useEffect(() => {
    setAuthed(isAuthenticated());
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      await login(username, password);
      setAuthed(true);
      setUsername('');
      setPassword('');
      setActiveTab('home');
    } catch (err: any) {
      console.error(err);
      setLoginError(err.response?.data?.detail || 'Login failed. Check credentials.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    setAuthed(false);
  };

  if (!authed) {
    return (
      <div className="min-h-screen bg-gray-50 text-gray-900 flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white border border-gray-200 rounded-lg p-6 sm:p-8 shadow-2xs space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex p-2.5 bg-gray-100 text-gray-900 border border-gray-200 rounded-lg mb-1">
              <Store className="w-6 h-6 stroke-[1.5]" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Gash Abe Shop</h1>
            <p className="text-xs text-gray-500">Sign in to access your shop dashboard</p>
          </div>

          {loginError && (
            <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-xs">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Username</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="username"
                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-black transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-black transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full bg-black hover:bg-gray-800 text-white font-medium py-2.5 rounded-lg text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loginLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-12">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-gray-100 text-gray-900 border border-gray-200 rounded-md">
              <Store className="w-4 h-4 stroke-[1.75]" />
            </div>
            <span className="text-sm font-bold text-gray-900">Gash Abe Shop</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleLogout}
              className="text-xs text-gray-500 hover:text-gray-900 px-2.5 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-4 pt-5">
        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 bg-white border border-gray-200 p-1 rounded-lg mb-6 shadow-2xs gap-1">
          <button
            onClick={() => setActiveTab('home')}
            className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer text-center ${
              activeTab === 'home'
                ? 'bg-black text-white'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => setActiveTab('sales')}
            className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer text-center ${
              activeTab === 'sales'
                ? 'bg-black text-white'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Today's sales
          </button>
          <button
            onClick={() => setActiveTab('purchases')}
            className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer text-center ${
              activeTab === 'purchases'
                ? 'bg-black text-white'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Purchases
          </button>
          <button
            onClick={() => setActiveTab('market-prices')}
            className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer text-center ${
              activeTab === 'market-prices'
                ? 'bg-black text-white'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Market prices
          </button>
          <button
            onClick={() => setActiveTab('items')}
            className={`col-span-2 sm:col-span-1 py-2 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer text-center ${
              activeTab === 'items'
                ? 'bg-black text-white'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Inventory items
          </button>
        </div>

        {/* Tab Views */}
        {activeTab === 'home' && <Home onNavigate={(page) => setActiveTab(page as any)} />}
        {activeTab === 'sales' && <SalesPage />}
        {activeTab === 'purchases' && <PurchasesPage />}
        {activeTab === 'market-prices' && <MarketPricesPage />}
        {activeTab === 'items' && <ItemsPage />}
      </main>
    </div>
  );
}

export default App;

