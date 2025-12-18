
import React, { useState } from 'react';
import { db } from '../db';
import { Product } from '../types';

const Stock = () => {
  const [products, setProducts] = useState(db.getProducts());
  const [showModal, setShowModal] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', sku: '', category: '', stock: 0, minStock: 0, price: 0, cost: 0 });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!newProduct.name.trim()) newErrors.name = "Required";
    if (!newProduct.sku.trim()) newErrors.sku = "Required";
    if (newProduct.cost < 0) newErrors.cost = "Cannot be negative";
    if (newProduct.price < 0) newErrors.price = "Cannot be negative";
    if (newProduct.price < newProduct.cost) newErrors.price = "Price below cost!";
    if (newProduct.stock < 0) newErrors.stock = "Initial stock cannot be negative";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    
    db.addProduct(newProduct);
    setProducts(db.getProducts());
    setShowModal(false);
    setNewProduct({ name: '', sku: '', category: '', stock: 0, minStock: 0, price: 0, cost: 0 });
    setErrors({});
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Inventory</h2>
          <p className="text-slate-500 font-medium">Monitoring {products.length} product lines</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-8 py-3 rounded-2xl font-bold shadow-xl shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all w-full sm:w-auto"
        >
          Add New Product
        </button>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex-1 relative">
            <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input 
              type="text" 
              placeholder="Filter by SKU, name or category..." 
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
          </div>
          <div className="flex space-x-2">
            <button className="px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-2xl border border-slate-200 transition-colors">Export CSV</button>
            <button className="px-5 py-3 text-sm font-bold text-white bg-slate-800 hover:bg-slate-900 rounded-2xl transition-colors">Refresh</button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                <th className="px-8 py-5">Product Details</th>
                <th className="px-8 py-5 text-center">Stock</th>
                <th className="px-8 py-5 text-right">Cost</th>
                <th className="px-8 py-5 text-right">Price</th>
                <th className="px-8 py-5 text-center">Health</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-800 text-base">{product.name}</span>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{product.sku} • {product.category}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <span className={`px-4 py-1.5 rounded-xl font-bold ${product.stock <= product.minStock ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-700'}`}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right font-medium text-slate-500">${product.cost.toLocaleString()}</td>
                  <td className="px-8 py-6 text-right font-black text-slate-900 text-base">${product.price.toLocaleString()}</td>
                  <td className="px-8 py-6">
                    <div className="flex justify-center">
                      {product.stock <= product.minStock ? (
                        <div className="flex items-center space-x-1.5 text-red-600">
                          <span className="w-2 h-2 bg-red-600 rounded-full animate-ping"></span>
                          <span className="font-bold text-[10px] uppercase tracking-wider">Restock Soon</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-1.5 text-emerald-500">
                          <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                          <span className="font-bold text-[10px] uppercase tracking-wider">Healthy</span>
                        </div>
                      )}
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
          <div className="bg-white rounded-[2.5rem] w-full max-w-2xl p-10 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start mb-8">
              <div>
                <h3 className="text-2xl font-black text-slate-800 tracking-tight">Add Product</h3>
                <p className="text-slate-500 font-medium">Inventory intake registration</p>
              </div>
              <button onClick={() => setShowModal(false)} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <form onSubmit={handleAddProduct} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Full Product Name</label>
                  <input required value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} type="text" className={`w-full px-5 py-4 bg-slate-50 border ${errors.name ? 'border-red-500' : 'border-slate-200'} rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-medium`} placeholder="e.g. Sony WH-1000XM5" />
                  {errors.name && <p className="text-red-500 text-[10px] font-bold mt-1 uppercase tracking-wider">{errors.name}</p>}
                </div>
                
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">SKU Code</label>
                  <input required value={newProduct.sku} onChange={e => setNewProduct({...newProduct, sku: e.target.value})} type="text" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 transition-all font-mono font-bold" placeholder="SNY-XM5-BLK" />
                </div>
                
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Category</label>
                  <input required value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})} type="text" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-blue-500/10 transition-all" placeholder="Electronics" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Unit Cost ($)</label>
                    <input required value={newProduct.cost} onChange={e => setNewProduct({...newProduct, cost: Number(e.target.value)})} type="number" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold" />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Unit Price ($)</label>
                    <input required value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: Number(e.target.value)})} type="number" className={`w-full px-5 py-4 bg-slate-50 border ${errors.price ? 'border-red-500' : 'border-slate-200'} rounded-2xl outline-none font-bold`} />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Initial Qty</label>
                    <input required value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: Number(e.target.value)})} type="number" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold" />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Alert Level</label>
                    <input required value={newProduct.minStock} onChange={e => setNewProduct({...newProduct, minStock: Number(e.target.value)})} type="number" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold" />
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 pt-6">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all border border-transparent hover:border-slate-200">Dismiss</button>
                <button type="submit" className="flex-1 py-4 bg-blue-600 text-white font-black rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-700 active:scale-95 transition-all uppercase tracking-widest text-sm">Register Inventory</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Stock;
