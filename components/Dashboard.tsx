import React, { useMemo } from 'react';
import { Transaction, Currency } from '../types';
import { TransactionList } from './TransactionList';
import { EXCHANGE_RATE } from '../constants';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend 
} from 'recharts';
import { DollarSign, Plus } from 'lucide-react';

interface DashboardProps {
  transactions: Transaction[];
  onAddClick: () => void;
  onAddIncomeClick: () => void;
  currency: Currency;
}

const COLORS = ['#059669', '#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#047857', '#065f46', '#064e3b'];

export const Dashboard: React.FC<DashboardProps> = ({ transactions, onAddClick, onAddIncomeClick, currency }) => {
  
  const formatAmount = (amount: number) => {
    if (currency === 'KHR') {
        return (amount * EXCHANGE_RATE).toLocaleString('en-US') + ' ៛';
    }
    return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const getConvertedAmount = (amount: number) => {
    return currency === 'KHR' ? amount * EXCHANGE_RATE : amount;
  };

  const stats = useMemo(() => {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    return {
      income,
      expenses,
      balance: income - expenses
    };
  }, [transactions]);

  const categoryData = useMemo(() => {
    const expenseMap: Record<string, number> = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        expenseMap[t.category] = (expenseMap[t.category] || 0) + getConvertedAmount(t.amount);
      });
    
    return Object.entries(expenseMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions, currency]);

  const monthlyData = useMemo(() => {
      // Simplified for demo: Last 7 transactions grouped by day
      const data = transactions.slice().sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(-7);
      return data.map(t => ({
          date: t.date.substring(5), // MM-DD
          amount: getConvertedAmount(t.type === 'expense' ? -t.amount : t.amount),
          type: t.type
      }));
  }, [transactions, currency]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Summary Cards */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-cash-100 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <p className="text-cash-600 font-medium text-sm">Total Balance</p>
            <button 
                onClick={onAddIncomeClick}
                className="flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-100 hover:bg-emerald-200 px-2 py-0.5 rounded-full transition-colors"
            >
                <Plus size={12} /> Add Balance
            </button>
          </div>
          <h3 className="text-3xl font-bold text-cash-900">{formatAmount(stats.balance)}</h3>
        </div>
        <div className="p-3 bg-cash-100 rounded-full text-cash-600 w-12 h-12 flex items-center justify-center">
          {currency === 'USD' ? (
            <DollarSign size={24} />
          ) : (
            <span className="text-2xl font-bold leading-none font-serif">៛</span>
          )}
        </div>
      </div>

      {/* Add New Transaction Button */}
      <button
        onClick={onAddClick}
        className="w-[20%] min-w-fit bg-cash-600 hover:bg-cash-700 text-white py-3 px-6 rounded-xl text-base font-medium transition-all shadow-sm shadow-cash-200 hover:shadow-md flex items-center justify-center gap-2 group"
      >
        <Plus size={20} className="group-hover:scale-110 transition-transform" /> 
        Add Expense
      </button>

      {/* Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-cash-100 h-[400px]">
          <h3 className="text-lg font-bold text-cash-900 mb-4">Expense Breakdown</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height="90%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-400">
              No expenses recorded yet.
            </div>
          )}
        </div>

        {/* Recent Activity Bar Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-cash-100 h-[400px]">
          <h3 className="text-lg font-bold text-cash-900 mb-4">Recent Flow</h3>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height="90%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="date" stroke="#059669" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis 
                    stroke="#059669" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(val) => currency === 'USD' ? `$${val}` : `${(val/1000).toFixed(0)}k`} 
                />
                <Bar dataKey="amount" name={`Amount (${currency})`} radius={[4, 4, 0, 0]}>
                    {monthlyData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.type === 'income' ? '#10b981' : '#ef4444'} />
                    ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-400">
              No recent activity.
            </div>
          )}
        </div>
      </div>

      {/* Transactions List */}
      <div className="mt-8">
        <TransactionList transactions={transactions} currency={currency} />
      </div>
    </div>
  );
};