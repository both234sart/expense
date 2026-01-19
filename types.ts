export type TransactionType = 'income' | 'expense';
export type Currency = 'USD' | 'KHR';

export interface Transaction {
  id: string;
  amount: number; // Stored in USD
  category: string;
  description: string;
  date: string;
  type: TransactionType;
}