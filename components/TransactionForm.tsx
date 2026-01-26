import React, { useState, useEffect } from 'react';
import { Transaction, TransactionType, Currency } from '../types';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, EXCHANGE_RATE } from '../constants';
import { suggestCategory } from '../services/geminiService';
import { 
  X, ChevronRight, Calendar, AlignLeft, Tag, 
  ArrowLeft, Check, Coffee, Car, Home, Zap, 
  Music, Heart, ShoppingBag, GraduationCap, 
  Plane, TrendingUp, HelpCircle, Briefcase, Gift
} from 'lucide-react';

interface TransactionFormProps {
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  onCancel: () => void;
  currency: Currency;
  defaultType: TransactionType;
}

// Icon mapping helper
const getCategoryIcon = (category: string) => {
  const map: Record<string, any> = {
    "Food & Dining": Coffee,
    "Transportation": Car,
    "Housing": Home,
    "Utilities": Zap,
    "Entertainment": Music,
    "Healthcare": Heart,
    "Shopping": ShoppingBag,
    "Personal Care": Heart,
    "Education": GraduationCap,
    "Travel": Plane,
    "Investments": TrendingUp,
    "Salary": Briefcase,
    "Freelance": Briefcase,
    "Business": Briefcase,
    "Gift": Gift,
    "Other": HelpCircle
  };
  const Icon = map[category] || Tag;
  return <Icon size={20} />;
};

export const TransactionForm: React.FC<TransactionFormProps> = ({ onAddTransaction, onCancel, currency, defaultType }) => {
  // Amount is managed as a string for the custom keypad
  const [amountStr, setAmountStr] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(defaultType === 'expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [inputCurrency, setInputCurrency] = useState<Currency>(currency);
  
  // UI States
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const isExpense = defaultType === 'expense';
  
  const theme = isExpense ? {
      text: 'text-red-600',
      textDark: 'text-red-800',
      bg: 'bg-red-500',
      bgHover: 'hover:bg-red-600',
      bgLight: 'bg-red-50',
      bgLightHover: 'group-hover:bg-red-100',
      shadow: 'shadow-red-200',
      disabled: 'bg-red-300'
  } : {
      text: 'text-emerald-600',
      textDark: 'text-emerald-800',
      bg: 'bg-emerald-500',
      bgHover: 'hover:bg-emerald-600',
      bgLight: 'bg-emerald-50',
      bgLightHover: 'group-hover:bg-emerald-100',
      shadow: 'shadow-emerald-200',
      disabled: 'bg-emerald-300'
  };

  // Keypad handlers
  const handleDigit = (digit: string) => {
    if (amountStr.length >= 10) return;
    if (digit === '.' && amountStr.includes('.')) return;
    if (digit === '.' && amountStr === '') {
        setAmountStr('0.');
        return;
    }
    setAmountStr(prev => prev + digit);
  };

  const handleBackspace = () => {
    setAmountStr(prev => prev.slice(0, -1));
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    let parsedAmount = parseFloat(amountStr);
    if (isNaN(parsedAmount) || parsedAmount === 0) return;

    // Convert to USD for storage if entered in KHR
    if (inputCurrency === 'KHR') {
        parsedAmount = parsedAmount / EXCHANGE_RATE;
    }

    onAddTransaction({
      amount: parsedAmount,
      description: description || category, // Fallback description
      category,
      date,
      type: defaultType
    });
  };

  const categories = defaultType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const currencySymbol = inputCurrency === 'USD' ? '$' : '៛';

  // Render Category Picker Modal Overlay
  if (showCategoryPicker) {
      return (
          <div className="flex flex-col h-full bg-white sm:rounded-3xl overflow-hidden relative animate-fade-in">
              <div className="p-4 border-b border-gray-100 flex items-center gap-3">
                  <button onClick={() => setShowCategoryPicker(false)} className="p-2 hover:bg-gray-100 rounded-full">
                      <ArrowLeft size={24} className="text-gray-600"/>
                  </button>
                  <h3 className="font-bold text-lg text-gray-800">Select Category</h3>
              </div>
              <div className="overflow-y-auto flex-1 p-2">
                  {categories.map(c => (
                      <button 
                        key={c}
                        onClick={() => { setCategory(c); setShowCategoryPicker(false); }}
                        className={`w-full p-4 flex items-center gap-4 rounded-xl transition-colors ${category === c ? `${theme.bgLight} ${theme.textDark}` : 'hover:bg-gray-50 text-gray-700'}`}
                      >
                          <div className={`p-2 rounded-full ${category === c ? `${theme.bgLight} ${theme.text}` : 'bg-gray-100 text-gray-500'}`}>
                              {getCategoryIcon(c)}
                          </div>
                          <span className="font-medium">{c}</span>
                          {category === c && <Check size={20} className={`ml-auto ${theme.text}`}/>}
                      </button>
                  ))}
              </div>
          </div>
      )
  }

  return (
    <div className="bg-white h-full sm:h-auto sm:min-h-[600px] w-full max-w-md mx-auto sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden font-sans relative">
      
      {/* Header */}
      <div className="flex justify-between items-center p-6 pb-2">
        <button 
            onClick={onCancel}
            className="p-2 -ml-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition-colors"
        >
            <X size={24} />
        </button>
        <h2 className="text-lg font-semibold text-gray-800">
            {defaultType === 'income' ? 'Add Balance' : 'Add Transaction'}
        </h2>
        <div className="w-10"></div> {/* Spacer for centering */}
      </div>

      {/* Amount Section */}
      <div className="flex flex-col items-center justify-center py-6">
        <div className="flex items-center gap-3 mb-2">
            <button 
                type="button"
                onClick={() => setInputCurrency(prev => prev === 'USD' ? 'KHR' : 'USD')}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                    inputCurrency === 'USD' 
                    ? `${theme.bg} text-white ${theme.shadow} shadow-md` 
                    : `${theme.bgLight} ${theme.textDark}`
                }`}
            >
                {inputCurrency}
            </button>
        </div>
        <div className="flex items-baseline justify-center gap-1 text-cash-900">
            <span className="text-4xl font-bold tracking-tight">
                {amountStr || '0'}
            </span>
            {!amountStr.includes('.') && inputCurrency === 'USD' && <span className="text-gray-400 text-2xl">.00</span>}
        </div>
      </div>

      {/* Form Fields */}
      <div className="px-6 space-y-2 mb-4 flex-1 overflow-y-auto">
        
        {/* Category Row */}
        <button 
            type="button"
            onClick={() => setShowCategoryPicker(true)}
            className="w-full flex items-center gap-4 py-4 border-b border-gray-100 group"
        >
            <div className={`w-10 h-10 rounded-full ${theme.bgLight} ${theme.text} flex items-center justify-center ${theme.bgLightHover} transition-colors`}>
                {getCategoryIcon(category)}
            </div>
            <span className="flex-1 text-left font-medium text-gray-800 text-lg">{category}</span>
            <ChevronRight size={20} className="text-gray-300" />
        </button>

        {/* Date Row */}
        <div className="relative w-full flex items-center gap-4 py-4 border-b border-gray-100 group">
            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-100 transition-colors pointer-events-none">
                <Calendar size={20} />
            </div>
            <div className="flex-1 text-left">
                <p className="font-medium text-gray-800 text-lg">
                    {new Date(date).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
            </div>
            {/* Invisible date input covering the row */}
            <input 
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
            />
            <ChevronRight size={20} className="text-gray-300 pointer-events-none" />
        </div>

        {/* Notes Row */}
        <div className="w-full flex items-center gap-4 py-4 border-b border-gray-100 group">
            <div className="w-10 h-10 rounded-full bg-gray-50 text-gray-600 flex items-center justify-center group-hover:bg-gray-100 transition-colors">
                <AlignLeft size={20} />
            </div>
            <input 
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Notes"
                className="flex-1 text-lg font-medium text-gray-800 placeholder:text-gray-300 outline-none bg-transparent"
            />
        </div>
      </div>

      {/* Custom Keypad */}
      <div className="bg-gray-50 p-2 pb-6">
        <div className="grid grid-cols-4 gap-2 h-64">
            {[1, 2, 3].map(num => (
                <button key={num} onClick={() => handleDigit(num.toString())} className="bg-white rounded-xl shadow-sm hover:bg-gray-50 text-2xl font-semibold text-gray-700 active:scale-95 transition-transform">
                    {num}
                </button>
            ))}
            <button onClick={handleBackspace} className="bg-white rounded-xl shadow-sm hover:bg-red-50 text-gray-500 hover:text-red-500 flex items-center justify-center active:scale-95 transition-transform">
                <ArrowLeft size={28} strokeWidth={2.5} />
            </button>

            {[4, 5, 6].map(num => (
                <button key={num} onClick={() => handleDigit(num.toString())} className="bg-white rounded-xl shadow-sm hover:bg-gray-50 text-2xl font-semibold text-gray-700 active:scale-95 transition-transform">
                    {num}
                </button>
            ))}
            {/* Enter Button Spanning Rows */}
            <button 
                onClick={() => handleSubmit()}
                className={`row-span-3 rounded-xl shadow-md text-white flex items-center justify-center active:scale-95 transition-all ${
                    !amountStr || amountStr === '0' 
                    ? `${theme.disabled} cursor-not-allowed` 
                    : `${theme.bg} ${theme.bgHover} ${theme.shadow}`
                }`}
                disabled={!amountStr || amountStr === '0'}
            >
                 <ChevronRight size={32} strokeWidth={3} />
            </button>

            {[7, 8, 9].map(num => (
                <button key={num} onClick={() => handleDigit(num.toString())} className="bg-white rounded-xl shadow-sm hover:bg-gray-50 text-2xl font-semibold text-gray-700 active:scale-95 transition-transform">
                    {num}
                </button>
            ))}

            <button onClick={() => handleDigit('.')} className="bg-white rounded-xl shadow-sm hover:bg-gray-50 text-2xl font-bold text-gray-700 pb-2 active:scale-95 transition-transform">.</button>
            <button onClick={() => handleDigit('0')} className="bg-white rounded-xl shadow-sm hover:bg-gray-50 text-2xl font-semibold text-gray-700 active:scale-95 transition-transform">0</button>
            <button onClick={() => handleDigit('00')} className="bg-white rounded-xl shadow-sm hover:bg-gray-50 text-xl font-semibold text-gray-600 active:scale-95 transition-transform">00</button>
        </div>
      </div>
    </div>
  );
};