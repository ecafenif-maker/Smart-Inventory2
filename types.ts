
export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  stock: number;
  minStock: number;
  price: number;
  cost: number;
}

export interface Sale {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  date: string;
  customerName: string;
}

export interface Transaction {
  id: string;
  type: 'INCOME' | 'EXPENSE';
  category: string;
  amount: number;
  description: string;
  date: string;
  account: 'CASH' | 'BANK';
}

export interface Transfer {
  id: string;
  fromAccount: 'CASH' | 'BANK';
  toAccount: 'CASH' | 'BANK';
  amount: number;
  date: string;
  note: string;
}

export interface DashboardStats {
  totalSales: number;
  totalProfit: number;
  totalStockValue: number;
  lowStockItems: number;
  cashBalance: number;
  bankBalance: number;
}
