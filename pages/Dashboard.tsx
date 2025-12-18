
import React, { useEffect, useState } from 'react';
import { db } from '../db';
import { getBusinessInsights } from '../services/geminiService';
import { downloadProjectZip } from '../services/projectExporter';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const [insights, setInsights] = useState<string>("Analyzing your data...");
  const [loadingInsights, setLoadingInsights] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  
  const balances = db.getBalances();
  const products = db.getProducts();
  const sales = db.getSales();
  const lowStock = products.filter(p => p.stock <= p.minStock);

  const totalSalesRevenue = sales.reduce((acc, s) => acc + s.totalPrice, 0);

  useEffect(() => {
    const fetchInsights = async () => {
      setLoadingInsights(true);
      const res = await getBusinessInsights();
      setInsights(res);
      setLoadingInsights(false);
    };
    fetchInsights();
  }, []);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await downloadProjectZip();
    } catch (e) {
      console.error(e);
    } finally {
      setIsExporting(false);
    }
  };

  const chartData = [
    { name: 'Mon', sales: 4000 },
    { name: 'Tue', sales: 3000 },
    { name: 'Wed', sales: 2000 },
    { name: 'Thu', sales: 2780 },
    { name: 'Fri', sales: 1890 },
    { name: 'Sat', sales: 2390 },
    { name: 'Sun', sales: 3490 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Executive Dashboard</h2>
          <p className="text-slate-500 font-medium">Real-time business performance overview</p>
        </div>
        <button 
          onClick={handleExport}
          disabled={isExporting}
          className="flex items-center space-x-2 bg-slate-800 text-white px-6 py-3 rounded-2xl font-bold shadow-xl hover:bg-slate-900 active:scale-95 transition-all disabled:opacity-50"
        >
          <svg className={`w-5 h-5 ${isExporting ? 'animate-bounce' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          <span>{isExporting ? 'Bundling...' : 'Download Project'}</span>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Cash Balance" value={`$${balances.cash.toLocaleString()}`} subtitle="On-hand liquidity" color="bg-emerald-500" />
        <StatCard title="Bank Balance" value={`$${balances.bank.toLocaleString()}`} subtitle="Corporate account" color="bg-blue-500" />
        <StatCard title="Total Revenue" value={`$${totalSalesRevenue.toLocaleString()}`} subtitle="Cumulative sales" color="bg-indigo-500" />
        <StatCard title="Low Stock Items" value={lowStock.length.toString()} subtitle="Requires attention" color="bg-orange-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sales Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/40">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-black text-slate-800">Sales Performance</h3>
            <select className="bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold p-2 uppercase tracking-widest text-slate-500">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b', fontWeight: 600}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b', fontWeight: 600}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ fontWeight: 800, color: '#1e293b' }}
                />
                <Area type="monotone" dataKey="sales" stroke="#3b82f6" fillOpacity={1} fill="url(#colorSales)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Insights Card */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/40 flex flex-col">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-3 bg-purple-100 rounded-2xl">
              <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" /></svg>
            </div>
            <h3 className="text-xl font-black text-slate-800 tracking-tight">AI Advisor</h3>
          </div>
          <div className="flex-1 overflow-y-auto text-sm text-slate-600 leading-relaxed font-medium">
            {loadingInsights ? (
              <div className="flex flex-col items-center justify-center h-full space-y-4">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-slate-100 border-t-purple-600"></div>
                <p className="font-bold text-slate-400 uppercase tracking-widest text-[10px]">Processing Data...</p>
              </div>
            ) : (
              <div className="whitespace-pre-line space-y-4">
                {insights}
                <button 
                  onClick={() => {
                     setLoadingInsights(true);
                     getBusinessInsights().then(setInsights).finally(() => setLoadingInsights(false));
                  }}
                  className="mt-6 flex items-center text-purple-600 font-bold hover:text-purple-700 transition-colors uppercase tracking-widest text-xs"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                  Recalculate Insights
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Recent Activity Ledger</h3>
          <button className="text-blue-600 text-xs font-bold hover:underline uppercase tracking-widest">View History</button>
        </div>
        <table className="w-full text-left">
          <thead className="bg-slate-50/30 text-slate-400 text-[10px] font-black uppercase tracking-widest">
            <tr>
              <th className="px-8 py-4">Product Line</th>
              <th className="px-8 py-4">Customer</th>
              <th className="px-8 py-4 text-center">Qty</th>
              <th className="px-8 py-4 text-right">Revenue</th>
              <th className="px-8 py-4">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {sales.slice(-5).reverse().map((sale) => (
              <tr key={sale.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-8 py-5 font-bold text-slate-700">{sale.productName}</td>
                <td className="px-8 py-5 text-slate-500 font-medium">{sale.customerName}</td>
                <td className="px-8 py-5 text-center font-bold text-slate-700">{sale.quantity}</td>
                <td className="px-8 py-5 font-black text-slate-900 text-base text-right">${sale.totalPrice.toLocaleString()}</td>
                <td className="px-8 py-5 text-slate-400 font-medium">{new Date(sale.date).toLocaleDateString()}</td>
              </tr>
            ))}
            {sales.length === 0 && (
              <tr>
                <td colSpan={5} className="px-8 py-12 text-center text-slate-400 font-bold uppercase tracking-widest text-[10px]">No sales recorded yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, subtitle, color }: { title: string, value: string, subtitle: string, color: string }) => (
  <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/40 transition-transform hover:-translate-y-1">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
        <h4 className="text-3xl font-black text-slate-900 tracking-tighter">{value}</h4>
        <p className="text-[10px] text-slate-500 mt-2 font-bold uppercase tracking-tighter opacity-60">{subtitle}</p>
      </div>
      <div className={`p-3 rounded-2xl ${color} text-white shadow-lg`}>
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
      </div>
    </div>
  </div>
);

export default Dashboard;
