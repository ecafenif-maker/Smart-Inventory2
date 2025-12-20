
import React, { useEffect, useState } from 'react';
import { db } from '../db';
import { formatNaira } from '../utils/currency';
import { getBusinessInsights } from '../services/geminiService';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { PaymentMethod } from '../types';

const Dashboard = () => {
  const [data, setData] = useState({
    balances: db.getBalances(),
    products: db.getProducts(),
    transactions: db.getTransactions(),
    sales: db.getSales()
  });
  const [insights, setInsights] = useState("Analyzing treasury...");
  const [loadingInsights, setLoadingInsights] = useState(true);
  
  // Correction Modal State
  const [showCorrection, setShowCorrection] = useState(false);
  const [corrType, setCorrType] = useState<PaymentMethod | 'STOCK'>('CASH');
  const [corrValue, setCorrValue] = useState(0);
  const [corrReason, setCorrReason] = useState('');

  const loadData = () => {
    setData({
      balances: db.getBalances(),
      products: db.getProducts(),
      transactions: db.getTransactions(),
      sales: db.getSales()
    });
  };

  useEffect(() => {
    window.addEventListener('smart-inv-update', loadData);
    getBusinessInsights().then(res => {
      setInsights(res);
      setLoadingInsights(false);
    });
    return () => window.removeEventListener('smart-inv-update', loadData);
  }, []);

  const openCorrection = (type: PaymentMethod | 'STOCK') => {
    setCorrType(type);
    setCorrReason('');
    if (type === 'STOCK') {
      setCorrValue(data.products.reduce((acc, p) => acc + p.stock, 0));
    } else {
      setCorrValue(type === 'CASH' ? data.balances.cash : data.balances.bank);
    }
    setShowCorrection(true);
  };

  const handleCorrect = () => {
    if (corrType === 'STOCK') {
      // Correct first item for simplicity or logic can be extended
      if (data.products[0]) db.adjustStock(data.products[0].id, corrValue, corrReason);
    } else {
      db.adjustBalance(corrType, corrValue, corrReason);
    }
    setShowCorrection(false);
    loadData();
  };

  const chartData = [
    { name: 'Mon', revenue: 2400000 },
    { name: 'Tue', revenue: 1398000 },
    { name: 'Wed', revenue: 9800000 },
    { name: 'Thu', revenue: 3908000 },
    { name: 'Fri', revenue: 4800000 },
    { name: 'Sat', revenue: 3800000 },
    { name: 'Sun', revenue: 4300000 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Dashboard</h2>
          <p className="text-slate-500 font-medium">Real-time treasury & inventory oversight</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Cash Balance" value={formatNaira(data.balances.cash)} subtitle="Tap to correct balance" color="bg-emerald-500" onClick={() => openCorrection('CASH')} />
        <StatCard title="Bank Balance" value={formatNaira(data.balances.bank)} subtitle="Tap to correct balance" color="bg-blue-500" onClick={() => openCorrection('BANK')} />
        <StatCard title="Total Units" value={data.products.reduce((acc, p) => acc + p.stock, 0).toString()} subtitle="Inventory level" color="bg-indigo-500" />
        <StatCard title="Total Worth" value={formatNaira(data.balances.cash + data.balances.bank)} subtitle="Net corporate liquidity" color="bg-slate-800" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/40">
          <h3 className="text-xl font-bold mb-8">Cashflow Velocity</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 600}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 600}} />
                <Tooltip formatter={(v: any) => formatNaira(v)} contentStyle={{ borderRadius: '16px' }} />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fillOpacity={0.1} fill="#3b82f6" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/40">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-2xl">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <h3 className="text-xl font-bold">AI Insights</h3>
          </div>
          <p className="text-sm text-slate-600 font-medium leading-relaxed italic">"{insights}"</p>
        </div>
      </div>

      {/* Master Transaction Ledger for Total Visibility */}
      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden">
        <div className="px-8 py-6 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Master Ledger (Audit Log)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100">
              <tr>
                <th className="px-8 py-4">Timestamp</th>
                <th className="px-8 py-4">Transaction Details</th>
                <th className="px-8 py-4">Account</th>
                <th className="px-8 py-4 text-right">Impact (₦)</th>
                <th className="px-8 py-4 text-center">Class</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {data.transactions.slice().reverse().map((t) => (
                <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-8 py-5 text-slate-400 font-bold whitespace-nowrap">
                    {new Date(t.date).toLocaleDateString()} {new Date(t.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="px-8 py-5">
                    <p className="font-bold text-slate-800">{t.description}</p>
                    <p className="text-[10px] font-black text-slate-400 uppercase">{t.category}</p>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black border ${t.account === 'CASH' ? 'border-emerald-200 text-emerald-600' : 'border-blue-200 text-blue-600'}`}>
                      {t.account}
                    </span>
                  </td>
                  <td className={`px-8 py-5 text-right font-black ${t.type === 'EXPENSE' ? 'text-red-500' : 'text-blue-600'}`}>
                    {t.type === 'EXPENSE' ? '-' : '+'}{formatNaira(t.amount)}
                  </td>
                  <td className="px-8 py-5 text-center">
                    <span className={`text-[10px] font-black uppercase ${t.type === 'ADJUSTMENT' ? 'text-orange-500' : 'text-slate-400'}`}>
                      {t.type}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showCorrection && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md p-10 shadow-2xl">
            <h3 className="text-2xl font-black text-slate-800 tracking-tight mb-2">Balance Correction</h3>
            <p className="text-slate-500 text-sm mb-8 font-medium">Verify physical cash/bank and correct the ledger totals.</p>
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Physical Total (₦)</label>
                <input type="number" value={corrValue} onChange={e => setCorrValue(Number(e.target.value))} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-black text-2xl" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Reason for adjustment</label>
                <textarea value={corrReason} onChange={e => setCorrReason(e.target.value)} placeholder="e.g. Daily audit, Correction of error..." className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-medium h-24" />
              </div>
              <div className="flex space-x-3">
                <button onClick={() => setShowCorrection(false)} className="flex-1 py-4 text-slate-400 font-bold uppercase text-[10px] tracking-widest">Cancel</button>
                <button onClick={handleCorrect} className="flex-[2] py-4 bg-slate-800 text-white font-black rounded-2xl shadow-xl uppercase text-[10px] tracking-widest">Apply Correction</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ title, value, subtitle, color, onClick }: any) => (
  <button onClick={onClick} className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/40 text-left transition-transform hover:-translate-y-1 active:scale-95 group">
    <div className="flex justify-between items-start mb-4">
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
        <h4 className="text-2xl font-black text-slate-900 tracking-tighter">{value}</h4>
      </div>
      <div className={`p-3 rounded-2xl ${color} text-white shadow-lg`}>
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
      </div>
    </div>
    <p className="text-[10px] font-bold uppercase tracking-tighter text-slate-400 group-hover:text-blue-600 transition-colors flex items-center">
      {subtitle} {onClick && <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>}
    </p>
  </button>
);

export default Dashboard;
