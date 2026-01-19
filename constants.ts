import { Transaction } from "./types";

export const EXCHANGE_RATE = 4100;

export const EXPENSE_CATEGORIES = [
  "Food & Dining",
  "Transportation",
  "Housing",
  "Utilities",
  "Entertainment",
  "Healthcare",
  "Shopping",
  "Personal Care",
  "Education",
  "Travel",
  "Investments",
  "Other"
];

export const INCOME_CATEGORIES = [
  "Salary",
  "Freelance",
  "Business",
  "Investments",
  "Gift",
  "Other"
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: "1",
    amount: 5000,
    category: "Salary",
    description: "Monthly Paycheck",
    date: new Date(new Date().setDate(new Date().getDate() - 10)).toISOString().split('T')[0],
    type: "income"
  },
  {
    id: "2",
    amount: 120.50,
    category: "Food & Dining",
    description: "Grocery Run",
    date: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString().split('T')[0],
    type: "expense"
  },
  {
    id: "3",
    amount: 45.00,
    category: "Transportation",
    description: "Gasoline",
    date: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString().split('T')[0],
    type: "expense"
  },
  {
    id: "4",
    amount: 1200,
    category: "Housing",
    description: "Rent Payment",
    date: new Date(new Date().setDate(new Date().getDate() - 15)).toISOString().split('T')[0],
    type: "expense"
  },
  {
    id: "5",
    amount: 250,
    category: "Freelance",
    description: "Logo Design Project",
    date: new Date(new Date().setDate(new Date().getDate() - 3)).toISOString().split('T')[0],
    type: "income"
  },
];