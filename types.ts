
export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  sales: number;
  status: 'Active' | 'Low Stock' | 'Out of Stock';
  image: string;
}

export interface Order {
  id: string;
  customer: string;
  total: number;
  status: 'Delivered' | 'Processing' | 'Shipped' | 'Cancelled';
  date: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  preferredStore: string;
  totalOrders: number;
  totalSpent: number;
  lastOrder: string;
  status: 'Active' | 'Inactive';
}

export interface Staff {
  id: string;
  name: string;
  role: string;
  status: 'Working' | 'Resting';
  restHours?: number;
  avatar: string;
}

export interface SalesHistory {
  daily: number;
  monthly: number;
  yearly: number;
}

export interface BillRecord {
  id: string;
  amount: number;
  date: string;
  itemsCount: number;
}

export interface SalesData {
  name: string;
  val: number;
}

export type ViewType = 'landing' | 'login' | 'signup' | 'goodbye' | 'overview' | 'orders' | 'products' | 'customers' | 'reports' | 'staff' | 'billing';

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
