
import React, { useState } from 'react';
import { db } from '../db';
import { Transaction } from '../types';
import { formatNaira } from '../utils/currency';

const Finance = () => {
  const [transactions, setTransactions] = useState(db.getTransactions());
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  
  const [type, setType] = useState<'INCOME' | 'EXPENSE' | 'ADJUSTMENT'>('EXPENSE');
  
  const [formData, setFormData] = useState({ 
    category: '', 
    amount: 0, 
    description: '', 
    account: 'CASH' as 'CASH' | 'BANK',
    date: new Date().toISOString().split('T')[0]
  });
  const [error, setError] = useState('');

  const balances = db.getBalances();

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.amount <= 0) {
      setError("Amount must be greater than zero");
      return;
    }

    if (type === 'EXPENSE') {
      const currentBalance = formData.account === 'CASH' ? balances.cash : balances.bank;
      const originalAmount = editId ? transactions.find(t => t.id === editId)?.amount || 0 : 0;
      if (formData.amount > (currentBalance + originalAmount)) {
        setError("Insufficient funds in selected account");
        return;
      }
    }

    const tData = { ...formData, type, date: new Date(formData.date).toISOString() };
    if (editId) {
      db.updateTransaction(editId, tData);
    } else {
      db.addTransaction(tData as any);
    }

    setTransactions(db.getTransactions());
    setShowModal(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ category: '', amount: 0, description: '', account: 'CASH', date: new Date().toISOString().split('T')[0] });
    setEditId(null);
    setError('');
  };

  const handleEdit = (t: Transaction) => {
    if (t.category.startsWith('Transfer') || t.category === 'Product Sale') {
      alert("This is a system-generated transaction. Please edit the original Sale or Transfer record instead.");
      return;
    }
    setEditId(t.id);
    setType(t.type);
    setFormData({
      category: t.category,
      amount: t.amount,
      description: t.description,
      account: t.account,
      date: new Date(t.date).toISOString().split('T')[0]
    });
    setShowModal(true);
  };

  const handleDelete = (id: string, category: string) => {
    if (category.startsWith('Transfer') || category === 'Product Sale') {
      alert("System-generated transactions cannot be deleted directly. Delete the source record instead.");
      return;
    }
    if (window.confirm("Remove this entry permanently?")) {
      db.deleteTransaction(id);
      setTransactions(db.getTransactions());
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Finance</h2>
          <p className="text-slate-500 font-medium">Corporate treasury and cashflow management</p>
        </div>
        <div className="flex space-x-3 w-full sm:w-auto">
          <button 
            onClick={() => { resetForm(); setType('EXPENSE'); setShowModal(true); }}
            className="flex-1 sm:flex-none px-6 py-4 bg-white border border-slate-200 text-slate-700 font-bold rounded-2xl hover:bg-slate-50 transition-all text-xs uppercase tracking-widest"
          >
            Record Bill
          </button>
          <button 
            onClick={() => { resetForm(); setType('INCOME'); setShowModal(true); }}
            className="flex-1 sm:flex-none px-6 py-4 bg-blue-600 text-white font-bold rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all text-xs uppercase tracking-widest"
          >
            Add Revenue
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <BalanceCard label="Cash Reserves" value={balances.cash} icon={<IconCash />} color="text-emerald-600" />
        <BalanceCard label="Bank Institution" value={balances.bank} icon={<IconBank />} color="text-blue-600" />
        <BalanceCard label="Total Net Worth" value={balances.cash + balances.bank} icon={<IconVault />} color="text-slate-900" isHighlight />
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-widest">
              <tr>
                <th className="px-8 py-4">Transaction Details</th>
                <th className="px-8 py-4 text-center">Account</th>
                <th className="px-8 py-4">Category</th>
                <th className="px-8 py-4 text-right">Amount (₦)</th>
                <th className="px-8 py-4">Date</th>
                <th className="px-8 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {transactions.slice().reverse().map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center space-x-4">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${t.type === 'INCOME' ? 'bg-emerald-50 text-emerald-600' : t.type === 'EXPENSE' ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'}`}>
                        {t.type === 'INCOME' ? '↑' : t.type === 'EXPENSE' ? '↓' : '±'}
                      </div>
                      <span className="font-bold text-slate-800">{t.description}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-center font-black text-slate-400 text-[10px]">{t.account}</td>
                  <td className="px-8 py-5 text-slate-500">{t.category}</td>
                  <td className={`px-8 py-5 text-right font-black ${t.type === 'INCOME' ? 'text-blue-600' : 'text-red-600'}`}>
                    {t.type === 'INCOME' ? '+' : '-'}{formatNaira(t.amount)}
                  </td>
                  <td className="px-8 py-5 text-slate-400">{new Date(t.date).toLocaleDateString()}</td>
                  <td className="px-8 py-5">
                    <div className="flex justify-center space-x-2">
                      <button onClick={() => handleEdit(t)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></button>
                      <button onClick={() => handleDelete(t.id, t.category)} className="p-1.5 text-red-500 hover:bg-red-50 rounded"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md p-10 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-2xl font-black text-slate-800 tracking-tight mb-6">{editId ? 'Modify Transaction' : 'Record Entry'}</h3>
            <form onSubmit={handleAddTransaction} className="space-y-6">
              {error && <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-xs font-bold">{error}</div>}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Target Account</label>
                <div className="flex p-1 bg-slate-100 rounded-2xl">
                  <button type="button" onClick={() => setFormData({...formData, account: 'CASH'})} className={`flex-1 py-3 rounded-xl text-xs font-black tracking-widest transition-all ${formData.account === 'CASH' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}>CASH</button>
                  <button type="button" onClick={() => setFormData({...formData, account: 'BANK'})} className={`flex-1 py-3 rounded-xl text-xs font-black tracking-widest transition-all ${formData.account === 'BANK' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}>BANK</button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-1">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Category</label>
                  <input required placeholder="Utilities..." value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold text-slate-900" />
                </div>
                <div className="col-span-1">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Date</label>
                  <input required type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold text-slate-900" />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Amount (₦)</label>
                <input required type="number" step="0.01" value={formData.amount} onChange={e => setFormData({...formData, amount: Number(e.target.value)})} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-black text-2xl text-slate-900" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Description</label>
                <textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none h-24 font-bold text-slate-900" />
              </div>
              <div className="flex space-x-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all">Cancel</button>
                <button type="submit" className={`flex-1 py-4 text-white font-black rounded-2xl shadow-xl transition-all uppercase tracking-widest text-xs ${type === 'INCOME' ? 'bg-blue-600 shadow-blue-100' : 'bg-red-600 shadow-red-100'}`}>
                  {editId ? 'Save' : 'Post Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const BalanceCard = ({ label, value, icon, color, isHighlight }: any) => (
  <div className={`p-8 rounded-[2rem] border transition-all ${isHighlight ? 'bg-slate-900 text-white border-slate-900 shadow-2xl shadow-slate-900/20' : 'bg-white text-slate-900 border-slate-200 shadow-xl shadow-slate-200/40'}`}>
    <div className="flex justify-between items-start mb-4">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
      <div className={color}>{icon}</div>
    </div>
    <h4 className="text-3xl font-black tracking-tighter">{formatNaira(value)}</h4>
  </div>
);

const IconCash = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;
const IconBank = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 21h18M3 10h18M3 7l9-4 9 4M4 10h1v11H4V10zm5 0h1v11H9V10zm5 0h1v11h-1V10zm5 0h1v11h-1V10z" /></svg>;
const IconVault = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>;

export default Finance;