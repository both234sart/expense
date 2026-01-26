import React, { useState, useEffect } from 'react';
import { Transaction, Currency, TransactionType } from './types';
import { MOCK_TRANSACTIONS } from './constants';
import { Dashboard } from './components/Dashboard';
import { TransactionForm } from './components/TransactionForm';
import { LoginPage } from './components/LoginPage';
import { Wallet, Menu, User, Settings, LogOut, X, Bell, Shield, CreditCard, HelpCircle, Loader2 } from 'lucide-react';
import { supabase } from './services/supabaseClient';

type AuthMode = 'none' | 'guest' | 'user';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

const App: React.FC = () => {
  // Auth State
  const [authMode, setAuthMode] = useState<AuthMode>('none');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);

  // App State
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeModal, setActiveModal] = useState<TransactionType | null>(null);
  const [currency, setCurrency] = useState<Currency>('USD');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Initialization Logic
  useEffect(() => {
    const checkSession = async () => {
      setLoading(true);
      
      // Check if user manually selected guest mode previously
      const storedAuthMode = localStorage.getItem('auth_mode') as AuthMode;
      if (storedAuthMode === 'guest') {
        initializeGuestSession();
        setLoading(false);
        return;
      }

      // Check Supabase Session
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        await initializeUserSession(session.user);
      } else {
        setAuthMode('none');
      }
      setLoading(false);
    };

    checkSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session) {
        await initializeUserSession(session.user);
      } else if (localStorage.getItem('auth_mode') !== 'guest') {
        setAuthMode('none');
        setUser(null);
        setTransactions([]);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Save transactions to local storage ONLY if in guest mode
  useEffect(() => {
    if (authMode === 'guest') {
      localStorage.setItem('transactions_guest', JSON.stringify(transactions));
    }
  }, [transactions, authMode]);

  // Prevent scrolling when sidebar is open
  useEffect(() => {
    if (isSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isSidebarOpen]);

  const initializeGuestSession = () => {
      setAuthMode('guest');
      localStorage.setItem('auth_mode', 'guest');
      
      const saved = localStorage.getItem('transactions_guest');
      if (saved) {
          setTransactions(JSON.parse(saved));
      } else {
          setTransactions(MOCK_TRANSACTIONS);
      }
  };

  const initializeUserSession = async (authUser: any) => {
    setAuthMode('user');
    localStorage.setItem('auth_mode', 'user');
    
    setUser({
      id: authUser.id,
      name: authUser.user_metadata.full_name || authUser.email?.split('@')[0] || 'User',
      email: authUser.email || '',
      avatar: authUser.user_metadata.avatar_url
    });

    // Fetch data from Supabase
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .order('date', { ascending: false });

      if (error) throw error;

      if (data) {
        // Map DB types to App types if necessary, currently they match roughly
        setTransactions(data as Transaction[]);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
      // Fallback or empty
      setTransactions([]);
    }
  };

  const handleGoogleLogin = async () => {
      try {
        await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
             redirectTo: window.location.origin
          }
        });
      } catch (error) {
        console.error("Error logging in:", error);
      }
  };

  const handleGuestLogin = () => {
      initializeGuestSession();
  };

  const handleLogout = async () => {
      setIsSidebarOpen(false);
      
      if (authMode === 'user') {
        await supabase.auth.signOut();
      }
      
      setAuthMode('none');
      setUser(null);
      localStorage.removeItem('auth_mode');
      setTransactions([]);
  };

  const addTransaction = async (newTx: Omit<Transaction, 'id'>) => {
    // 1. Optimistic UI Update
    const tempId = Date.now().toString();
    const transaction: Transaction = {
      ...newTx,
      id: tempId,
    };
    
    setTransactions(prev => [transaction, ...prev]);
    setActiveModal(null);

    // 2. Persist Data
    if (authMode === 'user' && user) {
      try {
        const { data, error } = await supabase
          .from('transactions')
          .insert([{
            user_id: user.id,
            amount: newTx.amount,
            category: newTx.category,
            description: newTx.description,
            date: newTx.date,
            type: newTx.type
          }])
          .select()
          .single();

        if (error) throw error;

        // Replace optimistic ID with real DB ID
        if (data) {
          setTransactions(prev => prev.map(t => t.id === tempId ? { ...t, id: data.id.toString() } : t));
        }
      } catch (error) {
        console.error("Error saving transaction to Supabase:", error);
        // Optional: Revert optimistic update or show error
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f0fdf4] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-cash-600 animate-spin" />
      </div>
    );
  }

  if (authMode === 'none') {
      return <LoginPage onGoogleLogin={handleGoogleLogin} onGuestLogin={handleGuestLogin} />;
  }

  return (
    <div className="min-h-screen bg-[#f0fdf4] text-slate-800 font-sans">
      {/* Sidebar Overlay */}
      <div 
        className={`fixed inset-0 bg-black/40 z-[60] transition-opacity duration-300 backdrop-blur-sm ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* Sidebar Panel */}
      <div className={`fixed top-0 left-0 h-full w-80 bg-white z-[70] shadow-2xl transform transition-transform duration-300 ease-out flex flex-col ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        {/* Sidebar Header / Profile */}
        <div className="p-6 bg-gradient-to-br from-cash-50 to-white border-b border-cash-100 pt-16 relative">
           <button 
             onClick={() => setIsSidebarOpen(false)} 
             className="absolute top-5 right-5 p-1 bg-white rounded-full shadow-sm text-gray-400 hover:text-gray-600 transition-colors"
           >
             <X size={20} />
           </button>
           
           <div className="flex flex-col items-center">
             {authMode === 'user' && user?.avatar ? (
                 <img src={user.avatar} alt="Profile" className="w-20 h-20 rounded-full border-4 border-white shadow-lg mb-3 object-cover" />
             ) : (
                <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center border-4 border-white shadow-lg mb-3">
                    <User size={40} />
                </div>
             )}
             
             <h3 className="font-bold text-gray-900 text-xl">{user?.name || 'Guest User'}</h3>
             <p className="text-sm text-cash-600 font-medium bg-cash-100 px-3 py-1 rounded-full mt-1">
                 {authMode === 'user' ? 'Pro Plan' : 'Free Plan'}
             </p>
             {authMode === 'user' && <p className="text-xs text-gray-400 mt-2">{user?.email}</p>}
           </div>
        </div>

        {/* Sidebar Menu */}
        <div className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
           <div className="px-4 pb-2">
             <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Account</p>
           </div>
           
           <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 hover:text-cash-700 rounded-xl transition-all group">
              <div className="p-2 bg-gray-50 text-gray-500 group-hover:bg-white group-hover:text-cash-600 rounded-lg group-hover:shadow-sm transition-all">
                <Settings size={20} />
              </div>
              <span className="font-medium">Settings</span>
           </button>

           <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 hover:text-cash-700 rounded-xl transition-all group">
              <div className="p-2 bg-gray-50 text-gray-500 group-hover:bg-white group-hover:text-cash-600 rounded-lg group-hover:shadow-sm transition-all">
                <Bell size={20} />
              </div>
              <span className="font-medium">Notifications</span>
           </button>

           <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 hover:text-cash-700 rounded-xl transition-all group">
              <div className="p-2 bg-gray-50 text-gray-500 group-hover:bg-white group-hover:text-cash-600 rounded-lg group-hover:shadow-sm transition-all">
                <Shield size={20} />
              </div>
              <span className="font-medium">Security</span>
           </button>

           <div className="px-4 pb-2 pt-4">
             <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Support</p>
           </div>

           <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 hover:text-cash-700 rounded-xl transition-all group">
              <div className="p-2 bg-gray-50 text-gray-500 group-hover:bg-white group-hover:text-cash-600 rounded-lg group-hover:shadow-sm transition-all">
                <HelpCircle size={20} />
              </div>
              <span className="font-medium">Help Center</span>
           </button>
        </div>

        {/* Sidebar Footer */}
        <div className="p-6 border-t border-gray-100 bg-gray-50">
           <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 text-red-600 bg-white border border-gray-200 hover:bg-red-50 hover:border-red-100 rounded-xl transition-all shadow-sm font-semibold"
           >
              <LogOut size={20} />
              <span>Log Out</span>
           </button>
           <p className="text-center text-xs text-gray-400 mt-4">Version 1.0.0</p>
        </div>
      </div>

      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md border-b border-cash-200 z-50 h-16 transition-all">
        <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 hover:text-cash-800 rounded-lg transition-colors"
                aria-label="Open Menu"
            >
                <Menu size={26} />
            </button>
            <div className="flex items-center gap-2">
                <div className="bg-cash-600 p-2 rounded-lg text-white">
                    <Wallet size={24} />
                </div>
                <h1 className="text-xl font-bold text-cash-900 tracking-tight hidden xs:block">CashFlow<span className="text-cash-600">Green</span></h1>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
              <div className="bg-cash-100 p-1 rounded-lg flex text-sm font-medium">
                <button 
                    onClick={() => setCurrency('USD')}
                    className={`px-3 py-1.5 rounded-md transition-all ${currency === 'USD' ? 'bg-white text-cash-700 shadow-sm' : 'text-cash-500 hover:text-cash-700'}`}
                >
                    USD
                </button>
                <button 
                    onClick={() => setCurrency('KHR')}
                    className={`px-3 py-1.5 rounded-md transition-all ${currency === 'KHR' ? 'bg-white text-cash-700 shadow-sm' : 'text-cash-500 hover:text-cash-700'}`}
                >
                    KHR
                </button>
            </div>
            
            {/* Quick Profile Icon in Nav */}
            <button onClick={() => setIsSidebarOpen(true)} className="w-8 h-8 rounded-full overflow-hidden border border-cash-200">
                 {authMode === 'user' && user?.avatar ? (
                     <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                 ) : (
                    <div className="w-full h-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                        <User size={16} />
                    </div>
                 )}
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 pt-24 pb-8">
        {activeModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center sm:p-4 animate-in fade-in duration-200">
            <div className="w-full h-full sm:h-auto max-w-lg">
                <TransactionForm 
                    onAddTransaction={addTransaction} 
                    onCancel={() => setActiveModal(null)} 
                    currency={currency}
                    defaultType={activeModal}
                />
            </div>
          </div>
        )}

        <Dashboard 
          transactions={transactions} 
          onAddClick={() => setActiveModal('expense')}
          onAddIncomeClick={() => setActiveModal('income')}
          currency={currency}
        />
      </main>
    </div>
  );
};

export default App;