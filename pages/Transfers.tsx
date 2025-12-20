
import React, { useState, useEffect } from 'react';
import { db } from '../db';
import { Transfer } from '../types';
import { formatNaira } from '../utils/currency';

const Transfers = () => {
  const [transfers, setTransfers] = useState(db.getTransfers());
  const [editId, setEditId] = useState<string | null>(null);
  const [amount, setAmount] = useState(0);
  const [from, setFrom] = useState<'CASH' | 'BANK'>('BANK'); // Default to Bank to suggest withdrawal
  const [to, setTo] = useState<'CASH' | 'BANK'>('CASH'); // Default to Cash to suggest imprest funding
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const balances = db.getBalances();

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (from === to) return alert("Source and Destination accounts must be different.");
    
    const currentFromBalance = from === 'CASH' ? balances.cash : balances.bank;
    const originalAmount = editId ? transfers.find(t => t.id === editId)?.amount || 0 : 0;
    
    if (amount > (currentFromBalance + originalAmount)) return alert("Insufficient funds in the source account.");

    const tDate = new Date(date).toISOString();
    if (editId) {
      db.updateTransfer(editId, { amount, note, date: tDate, fromAccount: from, toAccount: to });
    } else {
      db.recordTransfer(amount, from, to, note, tDate);
    }

    setTransfers(db.getTransfers());
    resetForm();
  };

  const resetForm = () => {
    setAmount(0);
    setNote('');
    setEditId(null);
    setDate(new Date().toISOString().split('T')[0]);
  };

  const setHelper = (type: string) => {
    if (type === 'imprest') {
      setFrom('BANK');
      setTo('CASH');
      setNote('Imprest/Petty Cash Replenishment');
    } else if (type === 'deposit') {
      setFrom('CASH');
      setTo('BANK');
      setNote('Sales Cash Deposit to Bank');
    }
  };

  const handleEdit = (t: Transfer) => {
    setEditId(t.id);
    setAmount(t.amount);
    setFrom(t.fromAccount);
    setTo(t.toAccount);
    setNote(t.note);
    setDate(new Date(t.date).toISOString().split('T')[0]);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Delete this internal movement? Ledger entries for both accounts will be reversed.")) {
      db.deleteTransfer(id);
      setTransfers(db.getTransfers());
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in duration-500">
      <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-xl shadow-slate-200/40 h-fit">
        <h2 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">
          {editId ? 'Adjust Treasury Movement' : 'Internal Funds Transfer'}
        </h2>
        <p className="text-slate-500 font-medium mb-8">Redistribute liquidity between Bank and Cash accounts</p>
        
        <div className="flex space-x-2 mb-8">
          <button onClick={() => setHelper('imprest')} className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-100 transition-all border border-blue-100">Imprest Replenishment</button>
          <button onClick={() => setHelper('deposit')} className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-100 transition-all border border-emerald-100">Bank Sales Deposit</button>
        </div>

        <form onSubmit={handleTransfer} className="space-y-6">
          <div className="grid grid-cols-2 gap-6 p-6 bg-slate-50 rounded-3xl border border-slate-100">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Debit Source (From)</label>
              <select 
                value={from} 
                onChange={e => setFrom(e.target.value as any)}
                className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl font-black text-slate-900 outline-none transition-all"
              >
                <option value="BANK">BANK (₦{balances.bank.toLocaleString()})</option>
                <option value="CASH">CASH (₦{balances.cash.toLocaleString()})</option>
              </select>
            </div>
            <div className="flex items-center justify-center pt-6">
              <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </div>
            <div className="col-start-1 col-end-3">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Credit Destination (To)</label>
              <select 
                value={to} 
                onChange={e => setTo(e.target.value as any)}
                className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl font-black text-slate-900 outline-none transition-all"
              >
                <option value="CASH">CASH (₦{balances.cash.toLocaleString()})</option>
                <option value="BANK">BANK (₦{balances.bank.toLocaleString()})</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="col-span-1">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Transfer Amount (₦)</label>
              <input 
                required 
                type="number" 
                value={amount} 
                onChange={e => setAmount(Number(e.target.value))}
                className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-black text-2xl text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
            <div className="col-span-1">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Effective Date</label>
              <input required type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-black text-slate-900" />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Transaction Memo / Reference</label>
            <input 
              required 
              type="text" 
              placeholder="e.g. Bank Withdrawal for Petty Cash" 
              value={note}
              onChange={e => setNote(e.target.value)}
              className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold text-slate-900 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          <div className="flex space-x-3">
             {editId && (
               <button type="button" onClick={resetForm} className="flex-1 py-4 bg-slate-100 text-slate-500 font-bold rounded-2xl hover:bg-slate-200 transition-all uppercase tracking-widest text-xs">Cancel</button>
             )}
             <button type="submit" className="flex-[2] py-4 bg-slate-800 text-white font-black rounded-2xl shadow-xl hover:bg-slate-900 transition-all flex items-center justify-center space-x-2 uppercase tracking-widest text-xs">
              <span>{editId ? 'Apply Correction' : 'Commit Transfer'}</span>
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl shadow-slate-200/40 flex flex-col overflow-hidden">
        <div className="p-8 border-b border-slate-100 font-black text-slate-800 uppercase tracking-widest text-[10px] bg-slate-50/30 flex justify-between">
          <span>Internal Transfer History</span>
          <span>Visibility: High</span>
        </div>
        <div className="flex-1 overflow-y-auto">
          {transfers.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-20 text-center text-slate-400 opacity-50">
              <p className="font-bold uppercase tracking-widest text-[10px]">No treasury movements recorded.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {transfers.slice().reverse().map(t => (
                <div key={t.id} className="p-8 hover:bg-slate-50 transition-colors group flex justify-between items-center">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`text-[10px] font-black px-3 py-1 rounded-full ${t.fromAccount === 'BANK' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}>{t.fromAccount}</span>
                      <span className="text-slate-300 font-black">→</span>
                      <span className={`text-[10px] font-black px-3 py-1 rounded-full ${t.toAccount === 'BANK' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}>{t.toAccount}</span>
                    </div>
                    <p className="text-xl font-black text-slate-900">{formatNaira(t.amount)}</p>
                    <p className="text-sm text-slate-500 font-bold uppercase tracking-tight">{t.note}</p>
                    <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mt-2">{new Date(t.date).toLocaleString()}</p>
                  </div>
                  <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleEdit(t)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></button>
                    <button onClick={() => handleDelete(t.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                  </div>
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
