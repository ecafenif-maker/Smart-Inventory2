
import React, { useState } from 'react';
import { db } from '../db';

const Finance = () => {
  const [transactions, setTransactions] = useState(db.getTransactions());
  const [showModal, setShowModal] = useState(false);
  const [type, setType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');
  const [formData, setFormData] = useState({ category: '', amount: 0, description: '', account: 'CASH' as 'CASH' | 'BANK' });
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
      if (formData.amount > currentBalance) {
        setError("Insufficient funds in selected account");
        return;
      }
    }

    db.addTransaction({ ...formData, type, date: new Date().toISOString() });
    setTransactions(db.getTransactions());
    setShowModal(false);
    setFormData({ category: '', amount: 0, description: '', account: 'CASH' });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Accounts</h2>
          <p className="text-slate-500 font-medium">Financial operations and treasury</p>
        </div>
        <div className="flex space-x-3 w-full sm:w-auto">
           <button 
            onClick={() => { setType('EXPENSE'); setShowModal(true); setError(''); }}
            className="flex-1 sm:flex-none px-6 py-4 bg-white border border-slate-200 text-slate-700 font-bold rounded-2xl hover:bg-slate-50 active:scale-95 transition-all text-xs uppercase tracking-widest"
          >
            Record Bill
          </button>
          <button 
            onClick={() => { setType('INCOME'); setShowModal(true); setError(''); }}
            className="flex-1 sm:flex-none px-6 py-4 bg-blue-600 text-white font-bold rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all text-xs uppercase tracking-widest"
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
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-black text-slate-800 uppercase tracking-widest text-[10px]">Journal Entries</h3>
          <span className="text-[10px] text-slate-400 font-bold">LATEST 50 TRANSACTIONS</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-widest">
              <tr>
                <th className="px-8 py-4">Transaction Details</th>
                <th className="px-8 py-4 text-center">Account</th>
                <th className="px-8 py-4">Category</th>
                <th className="px-8 py-4 text-right">Credit/Debit</th>
                <th className="px-8 py-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {transactions.slice().reverse().map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${t.type === 'INCOME' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                        {t.type === 'INCOME' ? (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 11l5-5m0 0l5 5m-5-5v12" /></svg>
                        ) : (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 13l-5 5m0 0l-5-5m5 5V6" /></svg>
                        )}
                      </div>
                      <span className="font-bold text-slate-800">{t.description}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <span className="text-[10px] font-black bg-slate-100 px-3 py-1 rounded-full text-slate-500 tracking-tighter">{t.account}</span>
                  </td>
                  <td className="px-8 py-5 text-slate-500 font-medium">{t.category}</td>
                  <td className={`px-8 py-5 text-right font-black text-base ${t.type === 'INCOME' ? 'text-blue-600' : 'text-red-600'}`}>
                    {t.type === 'INCOME' ? '+' : '-'}${t.amount.toLocaleString()}
                  </td>
                  <td className="px-8 py-5 text-slate-400 font-medium">{new Date(t.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md p-10 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-2xl font-black text-slate-800 tracking-tight mb-2">Record Entry</h3>
            <p className="text-slate-500 font-medium mb-8">Type: <span className={type === 'INCOME' ? 'text-emerald-600 font-bold' : 'text-red-600 font-bold'}>{type}</span></p>
            
            <form onSubmit={handleAddTransaction} className="space-y-6">
              {error && (
                <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center space-x-3">
                  <span className="text-sm font-bold text-red-600">{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Target Account</label>
                <div className="flex p-1 bg-slate-100 rounded-2xl">
                  <button type="button" onClick={() => setFormData({...formData, account: 'CASH'})} className={`flex-1 py-3 rounded-xl text-xs font-black tracking-widest transition-all ${formData.account === 'CASH' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}>CASH</button>
                  <button type="button" onClick={() => setFormData({...formData, account: 'BANK'})} className={`flex-1 py-3 rounded-xl text-xs font-black tracking-widest transition-all ${formData.account === 'BANK' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}>BANK</button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Line Category</label>
                <input required type="text" placeholder="Utilities, Payroll, etc." value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold" />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Amount ($)</label>
                <input required type="number" min="0.01" step="0.01" value={formData.amount} onChange={e => setFormData({...formData, amount: Number(e.target.value)})} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-black text-2xl text-slate-800" />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Memo / Description</label>
                <textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none h-24 font-medium" placeholder="Notes for this transaction..."></textarea>
              </div>

              <div className="flex space-x-4 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all">Dismiss</button>
                <button type="submit" className={`flex-1 py-4 text-white font-black rounded-2xl shadow-xl transition-all uppercase tracking-widest text-xs ${type === 'INCOME' ? 'bg-blue-600 shadow-blue-100' : 'bg-red-600 shadow-red-100'}`}>Commit Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const BalanceCard = ({ label, value, icon, color, isHighlight }: { label: string, value: number, icon: React.ReactNode, color: string, isHighlight?: boolean }) => (
  <div className={`p-8 rounded-[2rem] border transition-all ${isHighlight ? 'bg-slate-900 text-white border-slate-900 shadow-2xl shadow-slate-900/20' : 'bg-white text-slate-900 border-slate-200 shadow-xl shadow-slate-200/40'}`}>
    <div className="flex justify-between items-start mb-4">
      <p className={`text-[10px] font-black uppercase tracking-widest ${isHighlight ? 'text-slate-400' : 'text-slate-400'}`}>{label}</p>
      <div className={color}>{icon}</div>
    </div>
    <h4 className="text-4xl font-black tracking-tighter">${value.toLocaleString()}</h4>
  </div>
);

const IconCash = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
);
const IconBank = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 21h18M3 10h18M3 7l9-4 9 4M4 10h1v11H4V10zm5 0h1v11H9V10zm5 0h1v11h-1V10zm5 0h1v11h-1V10z" /></svg>
);
const IconVault = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
);

export default Finance;
