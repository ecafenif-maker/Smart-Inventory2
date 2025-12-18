
import React, { useState } from 'react';
import { db } from '../db';

const Transfers = () => {
  const [transfers, setTransfers] = useState(db.getTransfers());
  const [amount, setAmount] = useState(0);
  const [from, setFrom] = useState<'CASH' | 'BANK'>('CASH');
  const [to, setTo] = useState<'CASH' | 'BANK'>('BANK');
  const [note, setNote] = useState('');

  const balances = db.getBalances();

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (from === to) return alert("Accounts must be different");
    const currentFromBalance = from === 'CASH' ? balances.cash : balances.bank;
    if (amount > currentFromBalance) return alert("Insufficient funds");

    db.recordTransfer(amount, from, to, note);
    setTransfers(db.getTransfers());
    setAmount(0);
    setNote('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* New Transfer Form */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm h-fit">
        <h2 className="text-xl font-bold text-slate-800 mb-2">Move Money</h2>
        <p className="text-slate-500 text-sm mb-8">Transfer funds between Cash and Bank accounts</p>
        
        <form onSubmit={handleTransfer} className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">From Account</label>
              <select 
                value={from} 
                onChange={e => setFrom(e.target.value as any)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="CASH">Cash (${balances.cash})</option>
                <option value="BANK">Bank (${balances.bank})</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">To Account</label>
              <select 
                value={to} 
                onChange={e => setTo(e.target.value as any)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="BANK">Bank (${balances.bank})</option>
                <option value="CASH">Cash (${balances.cash})</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Transfer Amount</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
              <input 
                required 
                type="number" 
                value={amount} 
                onChange={e => setAmount(Number(e.target.value))}
                className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-black text-2xl text-slate-800 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Reference Note</label>
            <input 
              required 
              type="text" 
              placeholder="e.g. Deposit to bank, Salary withdrawal..." 
              value={note}
              onChange={e => setNote(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none"
            />
          </div>

          <button type="submit" className="w-full py-4 bg-slate-800 text-white font-bold rounded-2xl shadow-xl hover:bg-slate-900 transition-all flex items-center justify-center space-x-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
            <span>Execute Transfer</span>
          </button>
        </form>
      </div>

      {/* Transfer History */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
        <div className="p-6 border-b border-slate-100 font-bold text-slate-800">Transfer Log</div>
        <div className="flex-1 overflow-y-auto">
          {transfers.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-12 text-center text-slate-400">
              <div className="p-4 bg-slate-50 rounded-full mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
              </div>
              <p>No transfers recorded yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {transfers.slice().reverse().map(t => (
                <div key={t.id} className="p-6 hover:bg-slate-50 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-bold text-slate-700">{t.fromAccount}</span>
                      <svg className="w-3 h-3 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                      <span className="text-sm font-bold text-slate-700">{t.toAccount}</span>
                    </div>
                    <span className="text-lg font-black text-slate-900">${t.amount.toLocaleString()}</span>
                  </div>
                  <p className="text-sm text-slate-500 mb-1">{t.note}</p>
                  <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">{new Date(t.date).toLocaleString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Transfers;
