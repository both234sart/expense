import React, { useState } from 'react';
import { Transaction, TransactionType, Currency } from '../types';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, EXCHANGE_RATE } from '../constants';
import { suggestCategory } from '../services/geminiService';
import { Loader2, Sparkles } from 'lucide-react';

interface TransactionFormProps {
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  onCancel: () => void;
  currency: Currency;
  defaultType: TransactionType;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ onAddTransaction, onCancel, currency, defaultType }) => {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(defaultType === 'expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [inputCurrency, setInputCurrency] = useState<Currency>(currency);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    let parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount)) return;

    // Convert to USD for storage if entered in KHR
    if (inputCurrency === 'KHR') {
        parsedAmount = parsedAmount / EXCHANGE_RATE;
    }

    onAddTransaction({
      amount: parsedAmount,
      description,
      category,
      date,
      type: defaultType
    });
  };

  const handleAutoCategorize = async () => {
      if (!description) return;
      setIsSuggesting(true);
      try {
          const suggested = await suggestCategory(description);
          // Check if suggested is valid for current type
          const categories = defaultType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
          if (categories.includes(suggested)) {
              setCategory(suggested);
          }
      } finally {
          setIsSuggesting(false);
      }
  };

  const categories = defaultType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const currencySymbol = inputCurrency === 'USD' ? '$' : '៛';
  const title = defaultType === 'expense' ? 'Add Transaction' : 'Add Balance';

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-lg border border-cash-200 max-w-lg mx-auto animate-fade-in-up">
      <h2 className="text-xl font-bold text-cash-900 mb-6">{title}</h2>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between items-center mb-1">
             <label className="block text-sm font-medium text-cash-700">
               Amount
             </label>
             <div className="flex bg-cash-50 rounded-lg p-1 border border-cash-100">
                <button
                   type="button"
                   onClick={() => setInputCurrency('USD')}
                   className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${inputCurrency === 'USD' ? 'bg-white text-cash-700 shadow-sm' : 'text-cash-400 hover:text-cash-600'}`}
                >USD</button>
                <button
                   type="button"
                   onClick={() => setInputCurrency('KHR')}
                   className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${inputCurrency === 'KHR' ? 'bg-white text-cash-700 shadow-sm' : 'text-cash-400 hover:text-cash-600'}`}
                >KHR</button>
             </div>
          </div>
          <div className="relative">
            <span className="absolute left-3 top-2.5 text-cash-500 font-serif">{currencySymbol}</span>
            <input
              type="number"
              step={inputCurrency === 'KHR' ? "100" : "0.01"}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full pl-8 pr-4 py-2 border border-cash-200 rounded-lg focus:ring-2 focus:ring-cash-500 focus:border-transparent outline-none transition-all"
              placeholder={inputCurrency === 'KHR' ? "4100" : "1.00"}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-cash-700 mb-1">Description</label>
          <div className="flex gap-2">
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="flex-1 px-4 py-2 border border-cash-200 rounded-lg focus:ring-2 focus:ring-cash-500 focus:border-transparent outline-none transition-all"
              placeholder={defaultType === 'expense' ? "e.g. Starbucks Coffee" : "e.g. Monthly Salary"}
            />
            {defaultType === 'expense' && (
                <button
                    type="button"
                    onClick={handleAutoCategorize}
                    disabled={isSuggesting || !description}
                    className="p-2 bg-cash-100 text-cash-600 rounded-lg hover:bg-cash-200 disabled:opacity-50 transition-colors"
                    title="Auto-categorize with AI"
                >
                    {isSuggesting ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                </button>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-cash-700 mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-2 border border-cash-200 rounded-lg focus:ring-2 focus:ring-cash-500 focus:border-transparent outline-none bg-white"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-cash-700 mb-1">Date</label>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-4 py-2 border border-cash-200 rounded-lg focus:ring-2 focus:ring-cash-500 focus:border-transparent outline-none"
          />
        </div>
      </div>

      <div className="flex gap-3 mt-8">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-2.5 px-4 border border-cash-200 text-cash-600 rounded-lg font-medium hover:bg-cash-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className={`flex-1 py-2.5 px-4 text-white rounded-lg font-medium hover:opacity-90 shadow-lg transition-colors ${
              defaultType === 'income' ? 'bg-emerald-600 shadow-emerald-200' : 'bg-cash-600 shadow-cash-200'
          }`}
        >
          {defaultType === 'income' ? 'Add Balance' : 'Add Expense'}
        </button>
      </div>
    </form>
  );
};