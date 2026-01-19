import React, { useState } from 'react';
import { Transaction, Currency } from '../types';
import { EXCHANGE_RATE } from '../constants';
import { ArrowUpCircle, ArrowDownCircle, Calendar, X } from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  currency: Currency;
}

export const TransactionList: React.FC<TransactionListProps> = ({ transactions, currency }) => {
  const [searchDate, setSearchDate] = useState('');

  const filteredTransactions = transactions.filter(t => {
    if (!searchDate) return true;
    return t.date === searchDate;
  });

  // Sort by date descending
  const sortedTransactions = [...filteredTransactions].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const formatAmount = (amount: number) => {
    if (currency === 'KHR') {
        return (amount * EXCHANGE_RATE).toLocaleString('en-US') + ' ៛';
    }
    return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-cash-100 overflow-hidden">
      <div className="p-6 border-b border-cash-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-cash-900">Transaction History</h2>
        
        <div className="relative flex items-center gap-2">
            <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-cash-400" size={16} />
                <input 
                    type="date"
                    value={searchDate}
                    onChange={(e) => setSearchDate(e.target.value)}
                    className="pl-9 pr-4 py-2 border border-cash-200 rounded-lg text-sm text-cash-700 focus:ring-2 focus:ring-cash-500 focus:border-transparent outline-none bg-cash-50/50 hover:bg-cash-50 transition-colors"
                    placeholder="Search by date"
                />
            </div>
            {searchDate && (
                <button 
                    onClick={() => setSearchDate('')}
                    className="p-2 text-cash-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                    title="Clear filter"
                >
                    <X size={18} />
                </button>
            )}
        </div>
      </div>
      <div className="divide-y divide-cash-50 max-h-[600px] overflow-y-auto">
        {sortedTransactions.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            {searchDate ? 'No transactions found for this date.' : 'No transactions found. Start spending (or saving)!'}
          </div>
        ) : (
          sortedTransactions.map((t) => (
            <div key={t.id} className="p-4 hover:bg-cash-50 transition-colors flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div className={`p-2 rounded-full ${t.type === 'income' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                  {t.type === 'income' ? <ArrowUpCircle size={20} /> : <ArrowDownCircle size={20} />}
                </div>
                <div>
                  <p className="font-medium text-cash-900">{t.description}</p>
                  <p className="text-sm text-cash-500">{t.category} • {t.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className={`font-bold font-mono ${t.type === 'income' ? 'text-emerald-600' : 'text-red-600'}`}>
                  {t.type === 'income' ? '+' : '-'}{formatAmount(t.amount)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};