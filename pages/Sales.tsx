
import React, { useState } from 'react';
import { db } from '../db';

const Sales = () => {
  const [sales, setSales] = useState(db.getSales());
  const [products] = useState(db.getProducts());
  const [showSaleModal, setShowSaleModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [customer, setCustomer] = useState('');
  const [error, setError] = useState('');

  const handleRecordSale = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!selectedProduct) {
      setError("Please select a product");
      return;
    }
    
    const product = products.find(p => p.id === selectedProduct);
    if (product && quantity > product.stock) {
      setError(`Insufficient stock. Only ${product.stock} units available.`);
      return;
    }

    try {
      db.recordSale(selectedProduct, quantity, customer);
      setSales(db.getSales());
      setShowSaleModal(false);
      setSelectedProduct('');
      setQuantity(1);
      setCustomer('');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const currentProduct = products.find(p => p.id === selectedProduct);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Sales Ledger</h2>
          <p className="text-slate-500 font-medium">Manage transactions and order fulfillment</p>
        </div>
        <button 
          onClick={() => setShowSaleModal(true)}
          className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-emerald-100 hover:bg-emerald-700 active:scale-95 transition-all w-full md:w-auto"
        >
          Create New Order
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-3 bg-white rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                <tr>
                  <th className="px-8 py-6">Order ID</th>
                  <th className="px-8 py-6">Client</th>
                  <th className="px-8 py-6">Item Ordered</th>
                  <th className="px-8 py-6 text-center">Qty</th>
                  <th className="px-8 py-6 text-right">Revenue</th>
                  <th className="px-8 py-6">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {sales.slice().reverse().map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-8 py-6 font-mono text-xs text-slate-400">#ORD-{sale.id.toUpperCase()}</td>
                    <td className="px-8 py-6 font-bold text-slate-800">{sale.customerName}</td>
                    <td className="px-8 py-6 font-medium text-slate-600">{sale.productName}</td>
                    <td className="px-8 py-6 text-center">
                      <span className="bg-slate-100 px-3 py-1 rounded-lg font-bold text-slate-700">{sale.quantity}</span>
                    </td>
                    <td className="px-8 py-6 text-right font-black text-emerald-600 text-base">
                      ${sale.totalPrice.toLocaleString()}
                    </td>
                    <td className="px-8 py-6 text-slate-400 font-medium">{new Date(sale.date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {sales.length === 0 && (
              <div className="py-20 flex flex-col items-center justify-center text-slate-400">
                <div className="p-4 bg-slate-50 rounded-full mb-4">
                  <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                </div>
                <p className="font-bold">Waiting for first sale...</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {showSaleModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg p-10 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-2xl font-black text-slate-800 tracking-tight mb-8">Process Sale</h3>
            
            <form onSubmit={handleRecordSale} className="space-y-6">
              {error && (
                <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center space-x-3">
                  <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                  <span className="text-sm font-bold text-red-600">{error}</span>
                </div>
              )}
              
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Inventory Item</label>
                <select 
                  required 
                  value={selectedProduct} 
                  onChange={e => { setSelectedProduct(e.target.value); setError(''); }}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all appearance-none cursor-pointer"
                >
                  <option value="">Select product...</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id} disabled={p.stock <= 0}>{p.name} (${p.price} | stock: {p.stock})</option>
                  ))}
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Quantity</label>
                  <input required min="1" type="number" value={quantity} onChange={e => setQuantity(Number(e.target.value))} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold focus:ring-4 focus:ring-emerald-500/10 transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Order Date</label>
                  <div className="w-full px-5 py-4 bg-slate-100 border border-slate-200 rounded-2xl text-slate-400 font-bold select-none">Today</div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Customer Identifier</label>
                <input required type="text" placeholder="e.g. Acme Corp or Retail Walk-in" value={customer} onChange={e => setCustomer(e.target.value)} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all font-medium" />
              </div>

              {currentProduct && (
                <div className="p-6 bg-emerald-50 rounded-3xl border border-emerald-100">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Total Invoice</p>
                      <p className="text-3xl font-black text-emerald-700">${(currentProduct.price * quantity).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">After Stock</p>
                      <p className="text-xl font-bold text-emerald-700">{currentProduct.stock - quantity}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex space-x-4 pt-4">
                <button type="button" onClick={() => setShowSaleModal(false)} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all">Cancel</button>
                <button type="submit" className="flex-1 py-4 bg-emerald-600 text-white font-black rounded-2xl shadow-xl shadow-emerald-100 hover:bg-emerald-700 active:scale-95 transition-all uppercase tracking-widest text-sm">Post Sale</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;
