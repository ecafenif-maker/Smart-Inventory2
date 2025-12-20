
export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  stock: number;
  minStock: number;
  price: number;
  cost: number;
  dateAdded: string;
}

export type PaymentMethod = 'CASH' | 'BANK';

export interface Sale {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  date: string;
  customerName: string;
  paymentMethod: PaymentMethod;
}

export interface Transaction {
  id: string;
  type: 'INCOME' | 'EXPENSE' | 'ADJUSTMENT';
  category: string;
  amount: number;
  description: string;
  date: string;
  account: PaymentMethod;
  relatedId?: string; // Links to Sale, Transfer, etc.
}

export interface Transfer {
  id: string;
  fromAccount: PaymentMethod;
  toAccount: PaymentMethod;
  amount: number;
  date: string;
  note: string;
}

export interface DashboardStats {
  totalSales: number;
  totalIncome: number;
  totalExpenses: number;
  cashBalance: number;
  bankBalance: number;
  lowStockItems: number;
}
