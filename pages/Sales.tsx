
import React, { useState, useEffect } from 'react';
import { db } from '../db';
import { Sale, PaymentMethod } from '../types';
import { formatNaira } from '../utils/currency';

const Sales = () => {
  const [sales, setSales] = useState(db.getSales());
  const [products] = useState(db.getProducts());
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [qty, setQty] = useState(1);
  const [customer, setCustomer] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('BANK');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const refresh = () => setSales(db.getSales());

  useEffect(() => {
    window.addEventListener('smart-inv-update', refresh);
    return () => window.removeEventListener('smart-inv-update', refresh);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      db.recordSale(selectedProduct, qty, customer, new Date(date).toISOString(), method);
      setShowModal(false);
      resetForm();
      alert("Sale recorded successfully!");
    } catch (err: any) {
      alert(err.message);
    }
  };

  const resetForm = () => {
    setSelectedProduct('');
    setQty(1);
    setCustomer('');
    setMethod('BANK');
    setDate(new Date().toISOString().split('T')[0]);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("ARE YOU SURE? Deleting this sale will reverse stock reduction and account balance totals instantly.")) {
      db.deleteSale(id);
      alert("Sale deleted and data reversed successfully.");
    }
  };

  const currentProd = products.find(p => p.id === selectedProduct);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Sales History</h2>
          <p className="text-slate-500 font-medium">Verified ledger of outbound inventory & revenue</p>
        </div>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all">
          New Sale Entry
        </button>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-widest">
              <tr>
                <th className="px-8 py-6">Date</th>
                <th className="px-8 py-6">Reference Details</th>
                <th className="px-8 py-6 text-center">Qty</th>
                <th className="px-8 py-6 text-center">Account Affected</th>
                <th className="px-8 py-6 text-right">Total (₦)</th>
                <th className="px-8 py-6 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm font-medium">
              {sales.slice().reverse().map(s => (
                <tr key={s.id} className="hover:bg-slate-50 group transition-colors">
                  <td className="px-8 py-6 text-slate-400">{new Date(s.date).toLocaleDateString()}</td>
                  <td className="px-8 py-6">
                    <p className="font-bold text-slate-800">{s.customerName}</p>
                    <p className="text-[10px] text-slate-400 uppercase font-black">{s.productName}</p>
                  </td>
                  <td className="px-8 py-6 text-center font-black">{s.quantity}</td>
                  <td className="px-8 py-6 text-center">
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black border ${s.paymentMethod === 'CASH' ? 'border-emerald-100 text-emerald-600' : 'border-blue-100 text-blue-600'}`}>
                      {s.paymentMethod} BALANCE
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right font-black text-base">{formatNaira(s.totalPrice)}</td>
                  <td className="px-8 py-6 text-center">
                    <button onClick={() => handleDelete(s.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-all">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-lg p-10 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-2xl font-black text-slate-800 tracking-tight mb-8">Process Sale</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Item</label>
                <select required value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold text-slate-900">
                  <option value="">Select product...</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} (₦{p.price} | Stock: {p.stock})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Quantity</label>
                  <input required type="number" min="1" value={qty} onChange={e => setQty(Number(e.target.value))} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold text-slate-900" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Transaction Date</label>
                  <input required type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold text-slate-900" />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Payment Recipient Account</label>
                <div className="flex p-1 bg-slate-100 rounded-2xl">
                   <button type="button" onClick={() => setMethod('CASH')} className={`flex-1 py-3 rounded-xl text-xs font-black tracking-widest transition-all ${method === 'CASH' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400'}`}>CASH</button>
                   <button type="button" onClick={() => setMethod('BANK')} className={`flex-1 py-3 rounded-xl text-xs font-black tracking-widest transition-all ${method === 'BANK' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}>BANK</button>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Customer Name</label>
                <input required value={customer} onChange={e => setCustomer(e.target.value)} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold text-slate-900" />
              </div>
              {currentProd && (
                <div className="p-6 bg-emerald-50 rounded-3xl border border-emerald-100 flex justify-between items-center">
                  <span className="text-[10px] font-black uppercase text-emerald-600">Order Total</span>
                  <span className="text-2xl font-black text-emerald-700">{formatNaira(currentProd.price * qty)}</span>
                </div>
              )}
              <div className="flex space-x-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-4 text-slate-400 font-bold uppercase text-[10px] tracking-widest">Cancel</button>
                <button type="submit" className="flex-[2] py-4 bg-emerald-600 text-white font-black rounded-2xl shadow-xl uppercase text-[10px] tracking-widest">Confirm Sale</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;