
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  LayoutDashboard, ShoppingBag, Package, TrendingUp, Search, Bell, User, Plus, Filter, 
  ChevronDown, Sparkles, ArrowUpRight, ArrowDownRight, LogOut, Users, FileText, 
  Percent, Settings, HelpCircle, Share2, Send, MessageSquare, X, Mail, Lock, 
  ArrowRight, Calendar, MoreVertical, Download, Eye, Trash2, RefreshCw, Clock, 
  Printer, Minus, CheckCircle2, Store, Phone, MapPin, Tag, PlusCircle, ChevronLeft, ChevronRight, Home,
  Receipt, History, Landmark, FileBarChart2, FileText as FileIcon, List, PieChart as PieIcon, BarChart as BarIcon
} from 'lucide-react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';
import { ViewType, Product, Order, Customer, Staff, ChatMessage, SalesHistory, BillRecord } from './types';
import { chatWithGemini, generateAnnualBillingSummary } from './geminiService';

// --- Global Mock Data & Initial State ---
const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'Premium Wireless Headphones', category: 'Electronics', price: 199.99, stock: 45, sales: 120, status: 'Active', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80' },
  { id: '2', name: 'Smart Fitness Tracker', category: 'Electronics', price: 79.99, stock: 8, sales: 85, status: 'Low Stock', image: 'https://images.unsplash.com/photo-1579586337278-3f436f25d4d6?auto=format&fit=crop&w=900&q=80' },
  { id: '3', name: 'Organic Cotton T-Shirt', category: 'Apparel', price: 29.99, stock: 150, sales: 340, status: 'Active', image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80' },
  { id: '4', name: 'Coffee Brewing Kit', category: 'Home', price: 89.00, stock: 12, sales: 45, status: 'Active', image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80' },
  { id: '5', name: 'Leather Tech Sleeve', category: 'Apparel', price: 45.00, stock: 3, sales: 12, status: 'Low Stock', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80' },
];

const INITIAL_CUSTOMERS: Customer[] = [
  { id: 'C-001', name: 'John Doe', email: 'john@ezmart.com', phone: '+1 555-0123', address: '123 Main St, Springfield', preferredStore: 'EzMart Downtown', totalOrders: 12, totalSpent: 2450.50, lastOrder: '2023-10-24', status: 'Active' },
  { id: 'C-002', name: 'Alice Smith', email: 'alice@ezmart.com', phone: '+1 555-0456', address: '456 Oak Ave, Metropolis', preferredStore: 'EzMart North Hub', totalOrders: 8, totalSpent: 1240.20, lastOrder: '2023-10-25', status: 'Active' },
];

const INITIAL_STAFF: Staff[] = [
  { id: 'S-001', name: 'Sarah Miller', role: 'Manager', status: 'Working', avatar: 'https://i.pravatar.cc/150?u=sarah' },
  { id: 'S-002', name: 'James Wilson', role: 'Sales', status: 'Resting', restHours: 2, avatar: 'https://i.pravatar.cc/150?u=james' },
];

const COLORS = ['#ff8a00', '#64748b', '#94a3b8', '#cbd5e1', '#f1f5f9'];
const DEFAULT_PRODUCT_IMAGE = 'https://placehold.co/900x600/f8fafc/334155?text=Product';
const PRODUCT_IMAGE_MAP: Record<string, string> = {
  'premium wireless headphones': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
  'smart fitness tracker': 'https://images.unsplash.com/photo-1579586337278-3f436f25d4d6?auto=format&fit=crop&w=900&q=80',
  'organic cotton t-shirt': 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80',
  'coffee brewing kit': 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80',
  'leather tech sleeve': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
  'rice 5kg bag': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80',
  'sunflower cooking oil 1l': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=900&q=80',
  'toothpaste 150g': 'https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?auto=format&fit=crop&w=900&q=80',
  'bath soap bar pack': 'https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?auto=format&fit=crop&w=900&q=80',
  'fresh milk 1l': 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=900&q=80',
  'brown bread loaf': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80',
  'eggs pack of 12': 'https://images.unsplash.com/photo-1569288063643-5d29ad6f4f00?auto=format&fit=crop&w=900&q=80',
};
const getProductImageByName = (name: string) => PRODUCT_IMAGE_MAP[name.trim().toLowerCase()] || DEFAULT_PRODUCT_IMAGE;

// --- Sub-Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-4 px-8 py-4 transition-all duration-200 border-r-4 ${
      active ? 'border-[#ff8a00] bg-orange-50 text-[#ff8a00]' : 'border-transparent text-slate-400 hover:text-slate-900'
    }`}
  >
    <Icon size={20} className={active ? 'text-[#ff8a00]' : 'text-slate-400'} />
    <span className={`text-sm font-bold tracking-tight ${active ? 'text-[#ff8a00]' : ''}`}>{label}</span>
  </button>
);

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const history = [...messages, userMsg].map(m => ({ role: m.role, parts: [{ text: m.text }] }));
      const reply = await chatWithGemini(history);
      setMessages(prev => [...prev, { role: 'model', text: reply || "Error processing query." }]);
    } catch (e) {
      const errorText = e instanceof Error ? e.message : "Service error.";
      setMessages(prev => [...prev, { role: 'model', text: errorText }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed bottom-10 right-10 z-[100] no-print">
      {isOpen ? (
        <div className="bg-white w-[380px] h-[500px] rounded-[40px] shadow-2xl flex flex-col border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-10 duration-300">
          <div className="bg-[#ff8a00] p-6 flex items-center justify-between text-white font-black">
            <div className="flex items-center space-x-2"><Sparkles size={20}/> <span>EzMart AI</span></div>
            <button onClick={() => setIsOpen(false)}><X size={20} /></button>
          </div>
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/30">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-[18px] text-sm ${m.role === 'user' ? 'bg-[#ff8a00] text-white rounded-tr-none' : 'bg-white text-slate-700 shadow-sm rounded-tl-none'}`}>{m.text}</div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t flex space-x-2 bg-white">
            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSend()} placeholder="Ask AI..." className="flex-1 bg-slate-50 rounded-xl px-4 py-2 outline-none" />
            <button onClick={handleSend} className="bg-[#ff8a00] text-white p-2 rounded-xl"><Send size={18} /></button>
          </div>
        </div>
      ) : (
        <button onClick={() => setIsOpen(true)} className="bg-[#ff8a00] text-white p-5 rounded-[32px] shadow-2xl flex items-center space-x-2 hover:scale-105 transition-all"><MessageSquare size={24} /><span className="font-black">AI Assistant</span></button>
      )}
    </div>
  );
};

// --- View: Dashboard Overview ---

const DashboardOverview = ({ sales, products }: { sales: SalesHistory, products: Product[] }) => {
  const barData = useMemo(() => {
    const categories: Record<string, number> = {};
    products.forEach(p => {
      categories[p.category] = (categories[p.category] || 0) + p.sales;
    });
    return Object.entries(categories).map(([name, val]) => ({ name, val }));
  }, [products]);

  const pieData = useMemo(() => {
    const statusCounts = {
      'Active': products.filter(p => p.stock >= 10).length,
      'Low Stock': products.filter(p => p.stock < 10 && p.stock > 0).length,
      'Out of Stock': products.filter(p => p.stock === 0).length,
    };
    return Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
  }, [products]);

  return (
    <div className="space-y-8 pb-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#ff8a00] text-white p-8 rounded-[40px] shadow-lg flex flex-col justify-between">
          <div><p className="text-[10px] font-black uppercase tracking-widest opacity-80 text-white">Daily Sale</p><TrendingUp size={24} className="mt-2 text-white" /></div>
          <div className="mt-8"><h3 className="text-4xl font-black">${sales.daily.toLocaleString()}</h3><p className="text-xs font-bold mt-2">Active sales tracked today</p></div>
        </div>
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-transparent hover:border-orange-200 transition-all flex flex-col justify-between">
          <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Monthly Sale</p><Calendar size={24} className="mt-2 text-[#ff8a00]" /></div>
          <div className="mt-8"><h3 className="text-3xl font-black text-slate-900">${sales.monthly.toLocaleString()}</h3><p className="text-xs font-bold text-emerald-500 mt-2">+5.2% from last month</p></div>
        </div>
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-transparent hover:border-orange-200 transition-all flex flex-col justify-between">
          <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Yearly Sale</p><TrendingUp size={24} className="mt-2 text-[#ff8a00]" /></div>
          <div className="mt-8"><h3 className="text-3xl font-black text-slate-900">${sales.yearly.toLocaleString()}</h3><p className="text-xs font-bold text-slate-400 mt-2">Annual revenue forecast</p></div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Trend Area Chart */}
        <div className="bg-white p-10 rounded-[40px] shadow-sm">
          <h3 className="text-xl font-black mb-6 text-slate-900 flex items-center space-x-2">
            <TrendingUp size={20} className="text-[#ff8a00]"/> <span>Market Trends</span>
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[
                {name: 'Jan', val: 40000}, {name: 'Feb', val: 55000}, {name: 'Mar', val: 48000}, {name: 'Apr', val: 72000}, {name: 'May', val: 85000}
              ]}>
                <defs><linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ff8a00" stopOpacity={0.1}/><stop offset="95%" stopColor="#ff8a00" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                <Tooltip />
                <Area type="monotone" dataKey="val" stroke="#ff8a00" strokeWidth={4} fill="url(#colorVal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Bar Chart */}
        <div className="bg-white p-10 rounded-[40px] shadow-sm">
          <h3 className="text-xl font-black mb-6 text-slate-900 flex items-center space-x-2">
            <BarIcon size={20} className="text-[#ff8a00]"/> <span>Revenue by Category</span>
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="val" fill="#ff8a00" radius={[8, 8, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Pie Chart Stock Status */}
        <div className="bg-white p-10 rounded-[40px] shadow-sm lg:col-span-1">
          <h3 className="text-xl font-black mb-6 text-slate-900 flex items-center space-x-2">
            <PieIcon size={20} className="text-[#ff8a00]"/> <span>Inventory Health</span>
          </h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{paddingTop: '20px', fontSize: '10px', fontWeight: 'bold'}} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Recent Activity list or something similar */}
        <div className="bg-white p-10 rounded-[40px] shadow-sm lg:col-span-2">
          <h3 className="text-xl font-black mb-6 text-slate-900 flex items-center space-x-2">
            <List size={20} className="text-[#ff8a00]"/> <span>System Health & Status</span>
          </h3>
          <div className="space-y-4">
            {[
              { label: 'Cloud Database', status: 'Optimal', color: 'emerald' },
              { label: 'AI Inference Engine', status: 'Online', color: 'emerald' },
              { label: 'POS API Sync', status: 'Stable', color: 'emerald' },
              { label: 'Worker Availability', status: 'Peak Capacity', color: 'amber' }
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <span className="text-sm font-black text-slate-700">{item.label}</span>
                <span className={`px-3 py-1 bg-${item.color}-50 text-${item.color}-600 text-[10px] font-black uppercase rounded-lg`}>{item.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- View: Products (Stock List & Add Product) ---

const ProductsView = ({ products, onAddProduct }: { products: Product[], onAddProduct: (p: any) => void }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [newP, setNewP] = useState({ name: '', category: 'Electronics', price: '', stock: '', image: '' });

  const downloadProductCSV = () => {
    const headers = ['ID', 'Name', 'Category', 'Price', 'Stock', 'Sales', 'Status'].join(',');
    const rows = products.map(p => `${p.id},"${p.name}","${p.category}",${p.price},${p.stock},${p.sales},${p.status}`);
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ezmart_inventory_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h3 className="text-2xl font-black text-slate-900">Inventory Management</h3>
        <div className="flex items-center space-x-3">
          <button onClick={downloadProductCSV} className="px-6 py-3 bg-white border border-slate-200 text-slate-600 font-black rounded-2xl flex items-center space-x-2 hover:bg-slate-50 transition-colors shadow-sm">
            <Download size={18} />
            <span>Download CSV</span>
          </button>
          <button onClick={() => setShowAdd(!showAdd)} className="px-6 py-3 bg-[#ff8a00] text-white font-black rounded-2xl flex items-center space-x-2 shadow-lg hover:bg-orange-600 transition-colors">
            {showAdd ? <Minus size={18} /> : <PlusCircle size={18} />}
            <span>{showAdd ? 'Close' : 'Add Product'}</span>
          </button>
        </div>
      </div>

      {showAdd && (
        <div className="bg-white p-8 rounded-[40px] shadow-sm animate-in slide-in-from-top-4 duration-300 border border-orange-100">
          <h4 className="text-lg font-black mb-6 text-slate-900">Add New Market Product</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Product Name</label>
              <input placeholder="e.g. Wireless Mouse" className="w-full bg-slate-50 p-4 rounded-2xl outline-none focus:ring-2 focus:ring-[#ff8a00]" value={newP.name} onChange={e => setNewP({...newP, name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Category</label>
              <select className="w-full bg-slate-50 p-4 rounded-2xl outline-none appearance-none" value={newP.category} onChange={e => setNewP({...newP, category: e.target.value})}>
                <option>Electronics</option><option>Apparel</option><option>Home</option><option>Groceries</option><option>Beauty</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Price ($)</label>
              <input placeholder="0.00" type="number" className="w-full bg-slate-50 p-4 rounded-2xl outline-none" value={newP.price} onChange={e => setNewP({...newP, price: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Opening Stock</label>
              <input placeholder="Qty" type="number" className="w-full bg-slate-50 p-4 rounded-2xl outline-none" value={newP.stock} onChange={e => setNewP({...newP, stock: e.target.value})} />
            </div>
          </div>
          <div className="flex justify-end mt-8">
            <button onClick={() => { onAddProduct(newP); setNewP({ name: '', category: 'Electronics', price: '', stock: '', image: '' }); setShowAdd(false); }} className="px-12 py-4 bg-[#ff8a00] text-white font-black rounded-2xl hover:bg-orange-600 transition-colors shadow-xl shadow-orange-100">Add to Store Database</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-[40px] shadow-sm overflow-hidden border border-slate-100">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b">
            <tr><th className="px-8 py-5">Product Details</th><th className="px-8 py-5">Price</th><th className="px-8 py-5">Stock Level</th><th className="px-8 py-5">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {products.map(p => (
              <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-8 py-5">
                  <div className="flex items-center space-x-4">
                    <img src={p.image || getProductImageByName(p.name)} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = DEFAULT_PRODUCT_IMAGE; }} className="w-12 h-12 rounded-2xl object-cover shadow-sm" />
                    <div><p className="font-black text-slate-900">{p.name}</p><p className="text-[10px] font-bold text-slate-400 uppercase">{p.category}</p></div>
                  </div>
                </td>
                <td className="px-8 py-5 font-black text-slate-700">${p.price.toFixed(2)}</td>
                <td className="px-8 py-5">
                  <div className="flex flex-col w-32">
                    <span className="text-xs font-black mb-1 text-slate-900">{p.stock} Units</span>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden"><div className={`h-full ${p.stock < 10 ? 'bg-rose-500' : 'bg-[#ff8a00]'} rounded-full`} style={{width: `${Math.min(100, (p.stock / 200) * 100)}%`}}></div></div>
                  </div>
                </td>
                <td className="px-8 py-5">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${p.stock < 10 ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>{p.stock < 10 ? 'Restock' : 'Healthy'}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- View: Billing & Market Selection ---

const BillingView = ({ products, onBillGenerated, billHistory, annualSales }: { products: Product[], onBillGenerated: (amt: number, count: number) => void, billHistory: BillRecord[], annualSales: number }) => {
  const [cart, setCart] = useState<{product: Product, qty: number}[]>([]);
  const [invoiceMode, setInvoiceMode] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'day' | 'month' | 'year'>('all');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [annualSummary, setAnnualSummary] = useState<string | null>(null);

  const filteredBills = useMemo(() => {
    const today = new Date().toDateString();
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    return billHistory.filter(b => {
      const bDate = new Date(b.date);
      if (historyFilter === 'day') return b.date === today;
      if (historyFilter === 'month') return bDate.getMonth() === currentMonth && bDate.getFullYear() === currentYear;
      if (historyFilter === 'year') return bDate.getFullYear() === currentYear;
      return true;
    });
  }, [billHistory, historyFilter]);

  const addToCart = (p: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === p.id);
      if (existing) return prev.map(item => item.product.id === p.id ? {...item, qty: item.qty + 1} : item);
      return [...prev, {product: p, qty: 1}];
    });
  };

  const total = cart.reduce((acc, i) => acc + (i.product.price * i.qty), 0);
  const itemsCount = cart.reduce((acc, i) => acc + i.qty, 0);

  const handleGenerateSummary = async () => {
    setIsSummarizing(true);
    try {
      const filterLabel = historyFilter === 'day' ? 'Today\'s' : historyFilter === 'month' ? 'This Month\'s' : historyFilter === 'year' ? 'Annual' : 'Complete History';
      const summary = await generateAnnualBillingSummary(filteredBills, filteredBills.reduce((a, b) => a + b.amount, 0));
      setAnnualSummary(`## ${filterLabel} Financial Statement\n\n${summary}`);
    } catch (e) {
      setAnnualSummary("Error generating statement.");
    } finally {
      setIsSummarizing(false);
    }
  };

  const printReceipt = () => {
    window.print();
  };

  if (invoiceMode) {
    return (
      <div className="max-w-2xl mx-auto bg-white p-12 rounded-[48px] shadow-2xl space-y-8 animate-in zoom-in-95 print:p-0 print:shadow-none">
        <div className="flex justify-between border-b pb-6 border-slate-100 items-center">
          <div className="flex items-center space-x-2 text-[#ff8a00] font-black text-2xl"><Store size={32}/> <span>EzMart POS</span></div>
          <div className="text-right"><p className="text-xs font-black text-slate-400 uppercase tracking-widest">Receipt #</p><p className="font-black text-slate-900">POS-{Date.now().toString().slice(-6)}</p></div>
        </div>
        <div className="space-y-4">
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Transaction Details</div>
          <table className="w-full text-left">
            <thead className="text-[10px] font-black text-slate-400 uppercase border-b pb-2"><tr><th>Item</th><th className="text-center">Qty</th><th className="text-right">Price</th></tr></thead>
            <tbody className="divide-y divide-slate-50">
              {cart.map((i, idx) => (
                <tr key={idx}><td className="py-4 font-bold text-slate-900">{i.product.name}</td><td className="py-4 text-center font-bold text-slate-700">{i.qty}</td><td className="py-4 text-right font-black text-slate-900">${(i.product.price * i.qty).toFixed(2)}</td></tr>
              ))}
            </tbody>
          </table>
          <div className="border-t pt-4 flex justify-between items-center"><span className="text-lg font-black text-slate-900">Total Amount</span><span className="text-3xl font-black text-[#ff8a00]">${total.toFixed(2)}</span></div>
        </div>
        <div className="flex space-x-4 no-print">
          <button onClick={() => { onBillGenerated(total, itemsCount); setInvoiceMode(false); setCart([]); }} className="flex-1 py-5 bg-[#ff8a00] text-white font-black rounded-2xl flex items-center justify-center space-x-2 hover:bg-orange-600 transition-colors shadow-lg shadow-orange-100"><CheckCircle2 size={20}/> <span>Complete & Close</span></button>
          <button onClick={printReceipt} className="px-8 py-5 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-colors flex items-center space-x-2"><Printer size={20}/> <span>Print</span></button>
          <button onClick={() => setInvoiceMode(false)} className="px-8 py-5 bg-slate-50 text-slate-400 font-black rounded-2xl hover:bg-slate-100 transition-colors">Edit</button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 relative">
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          main { margin-left: 0 !important; padding: 0 !important; }
        }
      `}</style>
      
      {/* Financial Statement Modal */}
      {annualSummary && (
        <div className="fixed inset-0 z-[110] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-8 animate-in fade-in duration-300 no-print">
          <div className="bg-white max-w-3xl w-full max-h-[80vh] rounded-[48px] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-10 border-b flex items-center justify-between bg-white">
              <div className="flex items-center space-x-3 text-[#ff8a00]">
                <FileBarChart2 size={28}/>
                <h3 className="text-2xl font-black text-slate-900">Consolidated Statement</h3>
              </div>
              <button onClick={() => setAnnualSummary(null)} className="p-3 hover:bg-slate-50 rounded-full transition-colors"><X size={24}/></button>
            </div>
            <div className="flex-1 overflow-y-auto p-12 bg-slate-50/30">
               <div className="prose prose-slate max-w-none font-medium leading-relaxed whitespace-pre-wrap text-slate-700">
                 {annualSummary}
               </div>
            </div>
            <div className="p-8 border-t bg-white flex justify-end space-x-4">
              <button onClick={printReceipt} className="px-8 py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-colors flex items-center space-x-2"><Printer size={20}/> <span>Print Report</span></button>
              <button onClick={() => setAnnualSummary(null)} className="px-10 py-4 bg-white border border-slate-200 text-slate-600 font-black rounded-2xl hover:bg-slate-50 transition-colors">Dismiss</button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 no-print">
        <div className="bg-[#ff8a00] text-white p-8 rounded-[40px] shadow-lg flex items-center space-x-6 relative group overflow-hidden">
          <div className="p-4 bg-white/20 rounded-3xl"><Receipt size={40}/></div>
          <div className="relative z-10">
            <p className="text-xs font-black uppercase tracking-widest opacity-80">Today's Transactions</p>
            <h4 className="text-3xl font-black">${billHistory.filter(b => b.date === new Date().toDateString()).reduce((a, b) => a + b.amount, 0).toLocaleString()}</h4>
          </div>
          <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform"><Receipt size={120}/></div>
        </div>
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 flex items-center space-x-6 relative group overflow-hidden">
          <div className="p-4 bg-orange-50 text-[#ff8a00] rounded-3xl"><Landmark size={40}/></div>
          <div className="relative z-10">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Aggregate Annual Revenue</p>
            <h4 className="text-3xl font-black text-slate-900">${annualSales.toLocaleString()}</h4>
          </div>
          <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform text-slate-900"><Landmark size={120}/></div>
        </div>
      </div>

      <div className="flex justify-between items-center no-print">
        <h3 className="text-2xl font-black text-slate-900">POS Storefront</h3>
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => setShowHistory(!showHistory)} 
            className={`flex items-center space-x-2 px-6 py-3 font-bold rounded-2xl transition-all shadow-sm ${showHistory ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            {showHistory ? <ShoppingBag size={18}/> : <History size={18}/>}
            <span>{showHistory ? 'Back to POS' : 'All Transactions'}</span>
          </button>
        </div>
      </div>

      {showHistory ? (
        <div className="space-y-6 animate-in slide-in-from-top-4 duration-500 no-print">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div className="flex items-center bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100">
              {(['all', 'day', 'month', 'year'] as const).map(filter => (
                <button 
                  key={filter} 
                  onClick={() => setHistoryFilter(filter)} 
                  className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase transition-all ${historyFilter === filter ? 'bg-[#ff8a00] text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  {filter}
                </button>
              ))}
            </div>
            <div className="flex items-center space-x-3">
              <button 
                onClick={handleGenerateSummary} 
                disabled={isSummarizing || filteredBills.length === 0}
                className="flex items-center space-x-2 px-8 py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-all shadow-xl disabled:opacity-50"
              >
                {isSummarizing ? <RefreshCw size={18} className="animate-spin"/> : <Sparkles size={18}/>}
                <span>AI Bill Consolidation</span>
              </button>
              <button 
                onClick={printReceipt}
                className="flex items-center space-x-2 px-8 py-4 bg-white border border-slate-200 text-slate-900 font-black rounded-2xl hover:bg-slate-50 transition-all shadow-sm"
              >
                <Printer size={18}/>
                <span>Print Log</span>
              </button>
            </div>
          </div>

          <div className="bg-white p-10 rounded-[48px] shadow-sm border border-slate-100 overflow-hidden">
             <div className="overflow-x-auto">
               <table className="w-full text-left">
                 <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase border-b"><tr><th className="px-10 py-5">Bill ID</th><th className="px-10 py-5">Date</th><th className="px-10 py-5 text-center">Items</th><th className="px-10 py-5 text-right">Amount</th></tr></thead>
                 <tbody className="divide-y divide-slate-50">
                   {filteredBills.slice().reverse().map(b => (
                     <tr key={b.id} className="hover:bg-slate-50 transition-colors"><td className="px-10 py-5 font-black text-slate-900">#{b.id}</td><td className="px-10 py-5 text-sm font-bold text-slate-500">{b.date}</td><td className="px-10 py-5 text-center font-bold text-slate-500">{b.itemsCount}</td><td className="px-10 py-5 text-right font-black text-[#ff8a00]">${b.amount.toFixed(2)}</td></tr>
                   ))}
                   {filteredBills.length === 0 && <tr><td colSpan={4} className="py-24 text-center text-slate-300 font-black uppercase tracking-widest">No historical bills found</td></tr>}
                 </tbody>
               </table>
             </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-12 gap-10 no-print">
          <div className="col-span-8 space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map(p => (
                <button key={p.id} onClick={() => addToCart(p)} className="bg-white p-6 rounded-[32px] shadow-sm hover:shadow-md transition-all border border-transparent hover:border-orange-200 text-left space-y-3 group">
                  <div className="relative overflow-hidden rounded-2xl h-40">
                    <img src={p.image || getProductImageByName(p.name)} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = DEFAULT_PRODUCT_IMAGE; }} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors"/>
                    {p.stock < 10 && (
                      <div className="absolute top-3 right-3 px-2 py-1 bg-rose-500 text-white text-[8px] font-bold uppercase rounded-md shadow-lg">Low Stock</div>
                    )}
                  </div>
                  <p className="font-black text-slate-900 text-sm line-clamp-1">{p.name}</p>
                  <div className="flex justify-between items-center"><span className="text-sm font-black text-[#ff8a00]">${p.price}</span><span className="text-[10px] font-bold text-slate-400 uppercase">{p.stock} units</span></div>
                  <div className="w-full py-3 bg-orange-50 text-[#ff8a00] rounded-2xl flex items-center justify-center group-hover:bg-[#ff8a00] group-hover:text-white transition-all"><Plus size={18} /></div>
                </button>
              ))}
            </div>
          </div>
          <div className="col-span-4 bg-white p-8 rounded-[48px] shadow-lg flex flex-col h-[650px] border border-slate-100">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-50">
              <h3 className="text-xl font-black flex items-center space-x-2 text-slate-900"><ShoppingBag size={22}/> <span>Customer Cart</span></h3>
              <span className="text-[10px] font-black bg-orange-100 text-[#ff8a00] px-3 py-1 rounded-full">{itemsCount} Items</span>
            </div>
            <div className="flex-1 overflow-y-auto space-y-4 pr-2">
              {cart.length === 0 && (
                <div className="text-center py-24 space-y-4">
                  <div className="p-6 bg-slate-50 rounded-full inline-block text-slate-200"><ShoppingBag size={48}/></div>
                  <p className="text-slate-300 font-black uppercase tracking-widest text-xs">Selection Empty</p>
                </div>
              )}
              {cart.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center bg-slate-50/50 p-4 rounded-3xl border border-transparent hover:border-orange-100 transition-all">
                  <div className="flex-1">
                    <p className="text-sm font-black text-slate-900">{item.product.name}</p>
                    <p className="text-xs font-bold text-slate-400">{item.qty} x ${item.product.price}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button onClick={() => setCart(prev => prev.filter(i => i.product.id !== item.product.id))} className="text-rose-400 p-2 hover:bg-rose-50 rounded-xl transition-colors"><Trash2 size={18}/></button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 pt-6 border-t border-slate-100 space-y-6">
              <div className="flex justify-between items-center"><span className="text-slate-400 font-black uppercase tracking-widest text-xs">Total Bill</span><span className="text-3xl font-black text-slate-900">${total.toFixed(2)}</span></div>
              <button onClick={() => setInvoiceMode(true)} disabled={cart.length === 0} className="w-full py-6 bg-[#ff8a00] text-white font-black rounded-[32px] hover:bg-orange-600 disabled:opacity-50 flex items-center justify-center space-x-3 shadow-xl shadow-orange-100 transition-all transform active:scale-95"><Receipt size={24}/> <span className="text-lg">Checkout Order</span></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- View: Customers (Store Details) ---

const CustomersView = ({ customers }: { customers: Customer[] }) => (
  <div className="space-y-8">
    <div className="flex justify-between items-center"><h3 className="text-2xl font-black text-slate-900">Registered Mart Members</h3><button className="px-6 py-3 bg-white border border-slate-200 font-black rounded-2xl flex items-center space-x-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors"><Filter size={18}/> <span>Advanced Filter</span></button></div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {customers.map(c => (
        <div key={c.id} className="bg-white p-8 rounded-[40px] shadow-sm border border-transparent hover:border-orange-100 transition-all space-y-6">
          <div className="flex justify-between items-start">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-orange-100 rounded-3xl flex items-center justify-center text-[#ff8a00] font-black text-xl">{c.name.charAt(0)}</div>
              <div><h4 className="text-xl font-black text-slate-900">{c.name}</h4><p className="text-sm text-slate-400 font-bold">{c.email}</p></div>
            </div>
            <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase">{c.status}</span>
          </div>
          <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-50">
            <div className="space-y-1"><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center space-x-1"><Phone size={10}/> <span>Phone</span></p><p className="font-bold text-slate-900 text-sm">{c.phone}</p></div>
            <div className="space-y-1"><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center space-x-1"><Store size={10}/> <span>Mart Branch</span></p><p className="font-bold text-slate-900 text-sm">{c.preferredStore}</p></div>
            <div className="col-span-2 space-y-1"><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center space-x-1"><MapPin size={10}/> <span>Primary Address</span></p><p className="font-bold text-slate-900 text-sm leading-relaxed">{c.address}</p></div>
          </div>
          <div className="bg-slate-50 p-4 rounded-3xl flex justify-between items-center"><div className="text-center flex-1 border-r border-slate-200"><p className="text-[10px] font-black text-slate-400 uppercase">Orders</p><p className="text-lg font-black text-slate-900">{c.totalOrders}</p></div><div className="text-center flex-1"><p className="text-[10px] font-black text-slate-400 uppercase">Valuation</p><p className="text-lg font-black text-[#ff8a00]">${c.totalSpent.toLocaleString()}</p></div></div>
        </div>
      ))}
    </div>
  </div>
);

// --- View: Reports (Timed Generation) ---

const ReportsView = ({ sales, products, billHistory }: { sales: SalesHistory, products: Product[], billHistory: BillRecord[] }) => {
  const [report, setReport] = useState('');
  const [loading, setLoading] = useState(false);

  const getTopSelling = () =>
    [...products]
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 3)
      .map((p, index) => `${index + 1}. ${p.name} (${p.sales} units sold)`)
      .join('\n');

  const getLowStock = () => {
    const list = products.filter(p => p.stock < 10).map(p => `- ${p.name}: ${p.stock} units left`);
    return list.length ? list.join('\n') : '- No low-stock products right now.';
  };

  const buildNormalReport = (time: 'day' | 'month' | 'year') => {
    const revenue = time === 'day' ? sales.daily : time === 'month' ? sales.monthly : sales.yearly;
    const timeframeLabel = time === 'day' ? 'Daily Intelligence' : time === 'month' ? 'Monthly Synthesis' : 'Annual Fiscal Report';
    const recentBills = billHistory.slice(-5);
    const avgBill =
      recentBills.length > 0
        ? recentBills.reduce((sum, bill) => sum + bill.amount, 0) / recentBills.length
        : 0;

    return [
      `# ${timeframeLabel} - EzMart`,
      '',
      '## Revenue Snapshot',
      `- Revenue: $${revenue.toLocaleString()}`,
      `- Total Products: ${products.length}`,
      `- Recent Bills: ${recentBills.length}`,
      `- Average Recent Bill: $${avgBill.toFixed(2)}`,
      '',
      '## Top Selling Products',
      getTopSelling(),
      '',
      '## Low Stock Alerts',
      getLowStock(),
      '',
      '## Action Plan',
      '- Refill low-stock essentials before peak time.',
      '- Promote top-selling bundles near checkout.',
      '- Track billing trend and adjust stock weekly.',
    ].join('\n');
  };

  const handleGen = async (time: 'day' | 'month' | 'year') => {
    setLoading(true);
    try {
      setReport(buildNormalReport(time));
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAll = async () => {
    setLoading(true);
    try {
      const daily = buildNormalReport('day');
      const monthly = buildNormalReport('month');
      const yearly = buildNormalReport('year');
      setReport(
        [
          '# Consolidated Business Report',
          '',
          '## Daily Intelligence',
          daily,
          '',
          '## Monthly Synthesis',
          monthly,
          '',
          '## Annual Fiscal Report',
          yearly,
        ].join('\n')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 no-print">
      <div className="bg-white p-12 rounded-[48px] shadow-sm text-center space-y-6">
        <Sparkles size={48} className="mx-auto text-[#ff8a00]" />
        <h3 className="text-3xl font-black text-slate-900">Business Strategy Intelligence</h3>
        <p className="text-slate-400 font-bold max-w-md mx-auto">Generate business reports from daily bills and performance data for meaningful growth insights.</p>
        <div className="flex flex-wrap justify-center gap-4">
          <button onClick={() => handleGen('day')} className="px-8 py-4 bg-orange-50 text-[#ff8a00] font-black rounded-2xl hover:bg-orange-100 transition-all">Daily Intelligence</button>
          <button onClick={() => handleGen('month')} className="px-8 py-4 bg-orange-50 text-[#ff8a00] font-black rounded-2xl hover:bg-orange-100 transition-all">Monthly Synthesis</button>
          <button onClick={() => handleGen('year')} className="px-10 py-4 bg-[#ff8a00] text-white font-black rounded-2xl shadow-xl shadow-orange-100 hover:bg-orange-600 transition-all">Annual Fiscal Report</button>
          <button onClick={handleGenerateAll} className="px-8 py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-all">Generate All Reports</button>
        </div>
      </div>
      {loading && <div className="text-center py-12"><RefreshCw className="animate-spin mx-auto text-orange-400" size={40}/><p className="mt-4 font-black text-slate-400">Generating report...</p></div>}
      {report && (
        <div className="bg-white p-12 rounded-[48px] shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500 border border-slate-100 relative">
          <button onClick={() => window.print()} className="absolute top-10 right-10 p-3 bg-slate-50 rounded-xl text-slate-400 hover:text-slate-900 transition-all no-print"><Printer size={20}/></button>
          <div className="prose prose-slate max-w-none font-medium leading-relaxed whitespace-pre-wrap text-slate-700">{report}</div>
        </div>
      )}
    </div>
  );
};

// --- Main App Component ---

export default function App() {
  const [view, setView] = useState<ViewType>('landing');
  const [activeTab, setActiveTab] = useState<ViewType>('overview');
  const [history, setHistory] = useState<ViewType[]>(['overview']);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [customers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [staff] = useState<Staff[]>(INITIAL_STAFF);
  const [sales, setSales] = useState<SalesHistory>({ daily: 12540, monthly: 245000, yearly: 2890000 });
  const [billHistory, setBillHistory] = useState<BillRecord[]>([]);

  const navigateTo = (tab: ViewType) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(tab);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setActiveTab(tab);
  };

  const goBack = () => {
    if (historyIndex > 0) {
      const prevIdx = historyIndex - 1;
      setHistoryIndex(prevIdx);
      setActiveTab(history[prevIdx]);
    }
  };

  const goForward = () => {
    if (historyIndex < history.length - 1) {
      const nextIdx = historyIndex + 1;
      setHistoryIndex(nextIdx);
      setActiveTab(history[nextIdx]);
    }
  };

  const onAddProduct = (p: any) => {
    const newProduct: Product = {
      id: (products.length + 1).toString(),
      name: p.name || 'Stock Item',
      category: p.category || 'General',
      price: parseFloat(p.price) || 0,
      stock: parseInt(p.stock) || 0,
      sales: 0,
      status: 'Active',
      image: p.image || getProductImageByName(p.name || 'Product')
    };
    setProducts([newProduct, ...products]);
  };

  const onBillGenerated = (amt: number, count: number) => {
    const newBill: BillRecord = {
      id: Math.floor(100000 + Math.random() * 900000).toString(),
      amount: amt,
      date: new Date().toDateString(),
      itemsCount: count
    };
    setBillHistory(prev => [...prev, newBill]);
    setSales(prev => ({
      daily: prev.daily + amt,
      monthly: prev.monthly + amt,
      yearly: prev.yearly + amt
    }));
  };

  if (view === 'landing') return (
    <div className="min-h-screen bg-[#f6f4f0] flex flex-col items-center justify-center p-8">
      <div className="max-w-4xl text-center space-y-12">
        <div className="inline-flex p-6 bg-white rounded-[48px] shadow-2xl text-[#ff8a00] mb-4"><Store size={80} strokeWidth={2.5}/></div>
        <div className="space-y-4">
          <h1 className="text-7xl font-black text-slate-900 leading-tight tracking-tighter">EzMart <span className="text-[#ff8a00]">Enterprise.</span></h1>
          <p className="text-2xl text-slate-500 font-medium max-w-2xl mx-auto">Advanced Full-Stack Dashboard for Automated Inventory, AI Intelligence, and POS Operations.</p>
        </div>
        <button onClick={() => setView('login')} className="px-12 py-6 bg-[#ff8a00] text-white font-black rounded-[32px] text-xl shadow-2xl shadow-orange-200 hover:scale-105 hover:bg-orange-600 transition-all">Authenticate Dashboard Access</button>
      </div>
    </div>
  );

  if (view === 'login' || view === 'signup') return (
    <div className="min-h-screen bg-[#f6f4f0] flex items-center justify-center p-8">
      <div className="bg-white p-12 rounded-[48px] shadow-2xl w-full max-w-md space-y-10 border border-slate-100">
        <div className="text-center space-y-2">
          <h2 className="text-4xl font-black text-slate-900">{view === 'login' ? 'Admin Login' : 'Register Store'}</h2>
          <p className="text-slate-400 font-bold tracking-tight">Accessing Enterprise Fiscal Records</p>
        </div>
        <div className="space-y-4">
           <div className="bg-slate-50 p-5 rounded-3xl flex items-center space-x-4"><Mail className="text-slate-300"/><input placeholder="manager@ezmart.com" className="bg-transparent border-none outline-none font-bold flex-1 text-slate-900" /></div>
           <div className="bg-slate-50 p-5 rounded-3xl flex items-center space-x-4"><Lock className="text-slate-300"/><input type="password" placeholder="••••••••" className="bg-transparent border-none outline-none font-bold flex-1 text-slate-900" /></div>
        </div>
        <button onClick={() => setView('overview')} className="w-full py-5 bg-[#ff8a00] text-white font-black rounded-[24px] shadow-xl text-lg flex items-center justify-center space-x-2 hover:bg-orange-600 transition-all"><span>Enter Mart Core</span> <ArrowRight/></button>
        <div className="text-center"><p className="text-xs text-slate-400 font-bold">Standard 256-bit SSL Data Encryption Active</p></div>
      </div>
    </div>
  );

  if (view === 'goodbye') return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-orange-300 via-pink-300 to-violet-400 flex items-center justify-center p-8">
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-yellow-200/60 rounded-full blur-3xl" />
      <div className="absolute top-8 right-0 w-80 h-80 bg-cyan-200/60 rounded-full blur-3xl" />
      <div className="absolute -bottom-24 left-1/3 w-96 h-96 bg-fuchsia-200/50 rounded-full blur-3xl" />
      <div className="relative bg-white/80 backdrop-blur-md border border-white/70 shadow-2xl rounded-[48px] p-12 max-w-2xl w-full text-center space-y-8">
        <div className="inline-flex p-5 rounded-[32px] bg-[#ff8a00] text-white shadow-xl">
          <Sparkles size={52} />
        </div>
        <h1 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tight">Thanks for Visiting</h1>
        <p className="text-lg md:text-xl font-bold text-slate-700">Your session has ended. We look forward to seeing you again at EzMart.</p>
        <button
          onClick={() => setView('landing')}
          className="px-10 py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-all shadow-lg"
        >
          Go to Home
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f6f4f0] font-['Inter']">
      <aside className="w-[320px] bg-white border-r flex flex-col fixed inset-y-0 z-50 no-print">
        <div className="p-10 pb-8 flex items-center space-x-4">
          <div className="w-12 h-12 bg-[#ff8a00] rounded-2xl flex items-center justify-center text-white shadow-lg"><Store size={28} strokeWidth={2.5}/></div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter">EzMart</h1>
        </div>
        <nav className="flex-1 overflow-y-auto px-4">
          <SidebarItem icon={LayoutDashboard} label="Store Overview" active={activeTab === 'overview'} onClick={() => navigateTo('overview')} />
          <SidebarItem icon={Package} label="Inventory Stock" active={activeTab === 'products'} onClick={() => navigateTo('products')} />
          <SidebarItem icon={Printer} label="Point of Sale (POS)" active={activeTab === 'billing'} onClick={() => navigateTo('billing')} />
          <SidebarItem icon={Users} label="Client Registry" active={activeTab === 'customers'} onClick={() => navigateTo('customers')} />
          <SidebarItem icon={Users} label="Staff Management" active={activeTab === 'staff'} onClick={() => navigateTo('staff')} />
          <SidebarItem icon={FileText} label="AI Fiscal Insights" active={activeTab === 'reports'} onClick={() => navigateTo('reports')} />
        </nav>
        <div className="p-8 border-t"><button onClick={() => setView('goodbye')} className="w-full flex items-center justify-center space-x-3 py-4 text-rose-500 font-black text-sm bg-rose-50 rounded-2xl hover:bg-rose-100 transition-all"><LogOut size={18}/><span>Log Out</span></button></div>
      </aside>

      <main className="flex-1 ml-[320px] p-12 min-h-screen print:ml-0 print:p-0">
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-12 no-print">
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-3">
              <button 
                onClick={goBack} 
                disabled={historyIndex === 0}
                className="p-3 bg-white rounded-2xl text-slate-400 hover:text-[#ff8a00] disabled:opacity-30 shadow-sm transition-all"
                title="Go Back"
              >
                <ChevronLeft size={24} />
              </button>
              <button 
                onClick={goForward} 
                disabled={historyIndex === history.length - 1}
                className="p-3 bg-white rounded-2xl text-slate-400 hover:text-[#ff8a00] disabled:opacity-30 shadow-sm transition-all"
                title="Go Forward"
              >
                <ChevronRight size={24} />
              </button>
              <button 
                onClick={() => navigateTo('overview')} 
                className={`p-3 rounded-2xl shadow-sm transition-all ${activeTab === 'overview' ? 'bg-[#ff8a00] text-white' : 'bg-white text-slate-400 hover:text-[#ff8a00]'}`}
                title="Dashboard Home"
              >
                <Home size={24} />
              </button>
            </div>
            <h2 className="text-4xl font-black text-slate-900 capitalize tracking-tight">{activeTab.replace('-', ' ')}</h2>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3 bg-white py-2 pl-2 pr-6 rounded-[24px] shadow-sm border border-slate-50"><img src="https://i.pravatar.cc/150?u=marcus" className="w-12 h-12 rounded-[18px] shadow-sm"/><div className="flex flex-col"><span className="text-sm font-black text-slate-900">Marcus Ge</span><span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Mart Manager</span></div></div>
          </div>
        </header>

        {activeTab === 'overview' && <DashboardOverview sales={sales} products={products} />}
        {activeTab === 'products' && <ProductsView products={products} onAddProduct={onAddProduct} />}
        {activeTab === 'billing' && <BillingView products={products} onBillGenerated={onBillGenerated} billHistory={billHistory} annualSales={sales.yearly} />}
        {activeTab === 'customers' && <CustomersView customers={customers} />}
        {activeTab === 'reports' && <ReportsView sales={sales} products={products} billHistory={billHistory} />}
        {activeTab === 'staff' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 no-print">
            {staff.map(s => (
              <div key={s.id} className="bg-white p-8 rounded-[40px] shadow-sm flex flex-col items-center space-y-4 border border-transparent hover:border-orange-100 transition-all">
                <img src={s.avatar} className="w-20 h-20 rounded-[28px] object-cover shadow-sm" />
                <div className="text-center"><p className="font-black text-lg text-slate-900">{s.name}</p><p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{s.role}</p></div>
                <div className={`px-4 py-2 rounded-xl text-xs font-black uppercase ${s.status === 'Working' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>{s.status === 'Working' ? 'On Duty' : 'Resting'}</div>
              </div>
            ))}
          </div>
        )}

        <ChatBot />
      </main>
    </div>
  );
}
