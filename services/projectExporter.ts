
import JSZip from 'jszip';

/**
 * Note: In a real production environment, this would be handled by a build tool.
 * Here we manually map the project state to allow a direct zip download from the browser.
 */
export async function downloadProjectZip() {
  const zip = new JSZip();

  // Project Manifest (Mapping filenames to their current content)
  const files: Record<string, string> = {
    'index.tsx': `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`,
    'App.tsx': `import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Stock from './pages/Stock';
import Sales from './pages/Sales';
import Finance from './pages/Finance';
import Transfers from './pages/Transfers';

const App: React.FC = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/stock" element={<Stock />} />
          <Route path="/sales" element={<Sales />} />
          <Route path="/finance" element={<Finance />} />
          <Route path="/transfers" element={<Transfers />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;`,
    'types.ts': `export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  stock: number;
  minStock: number;
  price: number;
  cost: number;
}

export interface Sale {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  date: string;
  customerName: string;
}

export interface Transaction {
  id: string;
  type: 'INCOME' | 'EXPENSE';
  category: string;
  amount: number;
  description: string;
  date: string;
  account: 'CASH' | 'BANK';
}

export interface Transfer {
  id: string;
  fromAccount: 'CASH' | 'BANK';
  toAccount: 'CASH' | 'BANK';
  amount: number;
  date: string;
  note: string;
}`,
    'db.ts': `// ... (db.ts contents here)`,
    'README.md': `# SmartInventory Pro...`,
    '.gitignore': `node_modules\ndist\n.env\n.netlify`,
    'metadata.json': `{\n  "name": "SmartInventory Pro",\n  "description": "Production-grade inventory dashboard."\n}`
  };

  // Add files to zip
  Object.entries(files).forEach(([filename, content]) => {
    zip.file(filename, content);
  });

  // Generate and trigger download
  const blob = await zip.generateAsync({ type: 'blob' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'smart-inventory-pro-source.zip';
  link.click();
  window.URL.revokeObjectURL(url);
}
