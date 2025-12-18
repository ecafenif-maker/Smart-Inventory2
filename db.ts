
import { Product, Sale, Transaction, Transfer } from './types';

const DB_KEY = 'smart_inv_db';

interface DBState {
  products: Product[];
  sales: Sale[];
  transactions: Transaction[];
  transfers: Transfer[];
}

const INITIAL_STATE: DBState = {
  products: [
    { id: '1', name: 'MacBook Pro M3', sku: 'MBP-001', category: 'Laptops', stock: 15, minStock: 5, price: 2499, cost: 1800 },
    { id: '2', name: 'iPhone 15 Pro', sku: 'IPH-002', category: 'Phones', stock: 25, minStock: 10, price: 999, cost: 700 },
    { id: '3', name: 'AirPods Pro 2', sku: 'AIR-003', category: 'Audio', stock: 3, minStock: 10, price: 249, cost: 150 },
  ],
  sales: [],
  transactions: [
    { id: 't1', type: 'INCOME', category: 'Opening Balance', amount: 5000, description: 'Initial cash setup', date: new Date().toISOString(), account: 'CASH' },
    { id: 't2', type: 'INCOME', category: 'Opening Balance', amount: 25000, description: 'Bank account opening', date: new Date().toISOString(), account: 'BANK' },
  ],
  transfers: []
};

class Database {
  private state: DBState;

  constructor() {
    const saved = localStorage.getItem(DB_KEY);
    this.state = saved ? JSON.parse(saved) : INITIAL_STATE;
  }

  private save() {
    localStorage.setItem(DB_KEY, JSON.stringify(this.state));
  }

  // Products
  getProducts() { return this.state.products; }
  
  addProduct(p: Omit<Product, 'id'>) {
    const newProduct = { ...p, id: Math.random().toString(36).substr(2, 9) };
    this.state.products.push(newProduct);
    this.save();
    return newProduct;
  }

  updateProductStock(id: string, newStock: number) {
    const p = this.state.products.find(x => x.id === id);
    if (p) {
      p.stock = newStock;
      this.save();
    }
  }

  // Sales (Includes Business Logic: Reduce Stock, Create Income)
  getSales() { return this.state.sales; }

  recordSale(productId: string, quantity: number, customerName: string) {
    const product = this.state.products.find(p => p.id === productId);
    if (!product || product.stock < quantity) throw new Error('Insufficient stock');

    // 1. Reduce Stock
    product.stock -= quantity;

    // 2. Record Sale
    const total = product.price * quantity;
    const sale: Sale = {
      id: Math.random().toString(36).substr(2, 9),
      productId,
      productName: product.name,
      quantity,
      totalPrice: total,
      date: new Date().toISOString(),
      customerName
    };
    this.state.sales.push(sale);

    // 3. Auto-generate Income Transaction
    this.addTransaction({
      type: 'INCOME',
      category: 'Product Sale',
      amount: total,
      description: `Sale of ${quantity}x ${product.name}`,
      account: 'BANK', // Assume sales go to bank for this mock
      date: new Date().toISOString()
    });

    this.save();
    return sale;
  }

  // Finance
  getTransactions() { return this.state.transactions; }

  addTransaction(t: Omit<Transaction, 'id'>) {
    const newT = { ...t, id: Math.random().toString(36).substr(2, 9) };
    this.state.transactions.push(newT);
    this.save();
    return newT;
  }

  // Transfers
  getTransfers() { return this.state.transfers; }

  recordTransfer(amount: number, from: 'CASH' | 'BANK', to: 'CASH' | 'BANK', note: string) {
    const transfer: Transfer = {
      id: Math.random().toString(36).substr(2, 9),
      fromAccount: from,
      toAccount: to,
      amount,
      date: new Date().toISOString(),
      note
    };
    this.state.transfers.push(transfer);
    
    // Create dual transactions to balance accounts
    this.addTransaction({
      type: 'EXPENSE',
      category: 'Transfer Out',
      amount,
      description: `Transfer to ${to}: ${note}`,
      account: from,
      date: new Date().toISOString()
    });
    this.addTransaction({
      type: 'INCOME',
      category: 'Transfer In',
      amount,
      description: `Transfer from ${from}: ${note}`,
      account: to,
      date: new Date().toISOString()
    });

    this.save();
  }

  getBalances() {
    return this.state.transactions.reduce((acc, t) => {
      const multiplier = t.type === 'INCOME' ? 1 : -1;
      if (t.account === 'CASH') acc.cash += (t.amount * multiplier);
      else acc.bank += (t.amount * multiplier);
      return acc;
    }, { cash: 0, bank: 0 });
  }
}

export const db = new Database();
