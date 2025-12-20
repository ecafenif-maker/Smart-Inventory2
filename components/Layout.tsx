
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const SidebarItem = ({ to, label, icon }: { to: string, label: string, icon: React.ReactNode }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link to={to} className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${isActive ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-600 hover:bg-slate-100'}`}>
      {icon}
      <span className="font-semibold">{label}</span>
    </Link>
  );
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [showQuickAction, setShowQuickAction] = useState(false);
  const navigate = useNavigate();

  const handleAction = (path: string) => {
    setShowQuickAction(false);
    navigate(path);
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="w-72 bg-white border-r border-slate-200 fixed h-full hidden lg:block p-6">
        <div className="flex items-center space-x-3 mb-10">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
          </div>
          <span className="text-xl font-bold">SmartInv Pro</span>
        </div>
        <nav className="space-y-1">
          <SidebarItem to="/" label="Dashboard" icon={<IconHome />} />
          <SidebarItem to="/stock" label="Inventory" icon={<IconBox />} />
          <SidebarItem to="/sales" label="Sales" icon={<IconCart />} />
          <SidebarItem to="/finance" label="Finance" icon={<IconFinance />} />
          <SidebarItem to="/transfers" label="Transfers" icon={<IconTransfer />} />
        </nav>
      </aside>

      <main className="flex-1 lg:ml-72">
        <header className="h-20 bg-white border-b border-slate-200 px-10 flex items-center justify-between sticky top-0 z-20">
          <h2 className="font-bold text-slate-800">Control Center</h2>
          <button onClick={() => setShowQuickAction(true)} className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg hover:bg-blue-700 transition-all flex items-center space-x-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
            <span>Quick Action</span>
          </button>
        </header>
        <div className="p-10 max-w-7xl mx-auto">{children}</div>
      </main>

      {showQuickAction && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-sm p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-slate-800 tracking-tight">Post Entry</h3>
              <button onClick={() => setShowQuickAction(false)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="space-y-2">
              <ActionButton label="Add Sale" icon={<IconCart />} color="bg-emerald-50 text-emerald-600" onClick={() => handleAction('/sales')} />
              <ActionButton label="Add Stock" icon={<IconBox />} color="bg-blue-50 text-blue-600" onClick={() => handleAction('/stock')} />
              <ActionButton label="Add Finance" icon={<IconFinance />} color="bg-orange-50 text-orange-600" onClick={() => handleAction('/finance')} />
              <ActionButton label="Add Transfer" icon={<IconTransfer />} color="bg-purple-50 text-purple-600" onClick={() => handleAction('/transfers')} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ActionButton = ({ label, icon, color, onClick }: any) => (
  <button onClick={onClick} className={`${color} flex items-center space-x-4 p-4 rounded-2xl w-full font-bold hover:brightness-95 transition-all text-left`}>
    {icon}
    <span>{label}</span>
  </button>
);

const IconHome = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>;
const IconBox = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>;
const IconCart = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;
const IconFinance = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const IconTransfer = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>;

export default Layout;
