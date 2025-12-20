
import { Product, Sale, Transaction, Transfer, PaymentMethod } from './types';

const DB_KEY = 'smart_inv_db_v4';

interface DBState {
  products: Product[];
  sales: Sale[];
  transactions: Transaction[];
  transfers: Transfer[];
}

const INITIAL_STATE: DBState = {
  products: [
    { id: '1', name: 'MacBook Pro M3', sku: 'MBP-001', category: 'Laptops', stock: 15, minStock: 5, price: 2499000, cost: 1800000, dateAdded: new Date().toISOString() },
    { id: '2', name: 'iPhone 15 Pro', sku: 'IPH-002', category: 'Phones', stock: 25, minStock: 10, price: 999000, cost: 700000, dateAdded: new Date().toISOString() },
  ],
  sales: [],
  transactions: [
    { id: 't1', type: 'INCOME', category: 'Opening Balance', amount: 5000000, description: 'Initial cash setup', date: new Date().toISOString(), account: 'CASH' },
    { id: 't2', type: 'INCOME', category: 'Opening Balance', amount: 25000000, description: 'Bank account opening', date: new Date().toISOString(), account: 'BANK' },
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
    window.dispatchEvent(new Event('smart-inv-update'));
  }

  getProducts() { return [...this.state.products]; }
  getSales() { return [...this.state.sales]; }
  getTransactions() { return [...this.state.transactions]; }
  getTransfers() { return [...this.state.transfers]; }

  adjustBalance(account: PaymentMethod, newTotal: number, reason: string) {
    const current = this.getBalances()[account.toLowerCase() as 'cash' | 'bank'];
    const diff = newTotal - current;
    if (diff === 0) return;

    this.addTransaction({
      type: 'ADJUSTMENT',
      category: 'Manual Correction',
      amount: Math.abs(diff),
      description: `Adjustment: ${reason} (Ref: ${current} -> ${newTotal})`,
      account: account,
      date: new Date().toISOString()
    }, diff < 0 ? 'EXPENSE' : 'INCOME');
  }

  adjustStock(productId: string, newQty: number, reason: string) {
    const product = this.state.products.find(p => p.id === productId);
    if (!product) return;
    product.stock = newQty;
    this.save();
  }

  addProduct(p: Omit<Product, 'id'>) {
    const newProduct = { ...p, id: Math.random().toString(36).substr(2, 9) };
    this.state.products.push(newProduct);
    this.save();
  }

  updateProduct(id: string, updates: Partial<Product>) {
    const index = this.state.products.findIndex(p => p.id === id);
    if (index !== -1) {
      this.state.products[index] = { ...this.state.products[index], ...updates };
      this.save();
    }
  }

  updateTransaction(id: string, updates: Partial<Transaction>) {
    const index = this.state.transactions.findIndex(t => t.id === id);
    if (index !== -1) {
      this.state.transactions[index] = { ...this.state.transactions[index], ...updates };
      this.save();
    }
  }

  deleteProduct(id: string) {
    this.state.products = this.state.products.filter(p => p.id !== id);
    this.save();
  }

  recordSale(productId: string, quantity: number, customerName: string, date: string, method: PaymentMethod) {
    const product = this.state.products.find(p => p.id === productId);
    if (!product || product.stock < quantity) throw new Error('Insufficient stock');

    product.stock -= quantity;
    const total = product.price * quantity;
    const sale: Sale = {
      id: Math.random().toString(36).substr(2, 9),
      productId,
      productName: product.name,
      quantity,
      totalPrice: total,
      date,
      customerName,
      paymentMethod: method
    };
    this.state.sales.push(sale);
    this.addTransaction({
      type: 'INCOME',
      category: 'Product Sale',
      amount: total,
      description: `Sale: ${quantity}x ${product.name} to ${customerName}`,
      account: method,
      date,
      relatedId: sale.id
    });
    this.save();
  }

  deleteSale(id: string) {
    const sale = this.state.sales.find(s => s.id === id);
    if (!sale) return;
    const product = this.state.products.find(p => p.id === sale.productId);
    if (product) product.stock += sale.quantity;
    this.state.transactions = this.state.transactions.filter(t => t.relatedId !== id);
    this.state.sales = this.state.sales.filter(s => s.id !== id);
    this.save();
  }

  addTransaction(t: Omit<Transaction, 'id'>, overrideType?: 'INCOME' | 'EXPENSE') {
    const newT: Transaction = { 
      ...t, 
      id: Math.random().toString(36).substr(2, 9),
      type: overrideType || t.type
    };
    this.state.transactions.push(newT);
    this.save();
  }

  deleteTransaction(id: string) {
    this.state.transactions = this.state.transactions.filter(t => t.id !== id);
    this.save();
  }

  recordTransfer(amount: number, from: PaymentMethod, to: PaymentMethod, note: string, date: string) {
    const transfer: Transfer = {
      id: Math.random().toString(36).substr(2, 9),
      fromAccount: from,
      toAccount: to,
      amount,
      date,
      note
    };
    this.state.transfers.push(transfer);
    
    // Explicitly label the source of movement in the ledger
    this.addTransaction({
      type: 'EXPENSE',
      category: 'Internal Transfer',
      amount,
      description: `[Treasury] ${from} → ${to}: ${note}`,
      account: from,
      date,
      relatedId: transfer.id
    });
    
    // Explicitly label the destination of movement in the ledger
    this.addTransaction({
      type: 'INCOME',
      category: 'Internal Transfer',
      amount,
      description: `[Treasury] ${from} → ${to}: ${note}`,
      account: to,
      date,
      relatedId: transfer.id
    });
    this.save();
  }

  updateTransfer(id: string, updates: Partial<Transfer>) {
    const index = this.state.transfers.findIndex(t => t.id === id);
    if (index !== -1) {
      const transfer = this.state.transfers[index];
      const updatedTransfer = { ...transfer, ...updates };
      this.state.transfers[index] = updatedTransfer;

      this.state.transactions.forEach(t => {
        if (t.relatedId === id) {
          if (updates.amount !== undefined) t.amount = updates.amount;
          if (updates.date !== undefined) t.date = updates.date;
          if (updates.note !== undefined || updates.fromAccount !== undefined || updates.toAccount !== undefined) {
            const f = updates.fromAccount || updatedTransfer.fromAccount;
            const to = updates.toAccount || updatedTransfer.toAccount;
            const n = updates.note || updatedTransfer.note;
            t.description = `[Treasury] ${f} → ${to}: ${n}`;
          }
        }
      });
      this.save();
    }
  }

  deleteTransfer(id: string) {
    this.state.transactions = this.state.transactions.filter(t => t.relatedId !== id);
    this.state.transfers = this.state.transfers.filter(t => t.id !== id);
    this.save();
  }

  getBalances() {
    return this.state.transactions.reduce((acc, t) => {
      const multiplier = t.type === 'EXPENSE' ? -1 : 1;
      if (t.account === 'CASH') acc.cash += (t.amount * multiplier);
      else acc.bank += (t.amount * multiplier);
      return acc;
    }, { cash: 0, bank: 0 });
  }
}

export const db = new Database();
