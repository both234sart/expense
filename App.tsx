import React, { useState, useEffect } from 'react';
import { Transaction, Currency, TransactionType } from './types';
import { MOCK_TRANSACTIONS } from './constants';
import { Dashboard } from './components/Dashboard';
import { TransactionForm } from './components/TransactionForm';
import { Wallet } from 'lucide-react';

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('transactions');
    return saved ? JSON.parse(saved) : MOCK_TRANSACTIONS;
  });
  
  const [activeModal, setActiveModal] = useState<TransactionType | null>(null);
  const [currency, setCurrency] = useState<Currency>('USD');

  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  const addTransaction = (newTx: Omit<Transaction, 'id'>) => {
    const transaction: Transaction = {
      ...newTx,
      id: Date.now().toString(),
    };
    setTransactions(prev => [transaction, ...prev]);
    setActiveModal(null);
  };

  return (
    <div className="min-h-screen bg-[#f0fdf4] text-slate-800 font-sans">
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md border-b border-cash-200 z-50 h-16">
        <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-cash-600 p-2 rounded-lg text-white">
                <Wallet size={24} />
            </div>
            <h1 className="text-xl font-bold text-cash-900 tracking-tight">CashFlow<span className="text-cash-600">Green</span></h1>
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
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 pt-24 pb-8">
        {activeModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="w-full max-w-lg">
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