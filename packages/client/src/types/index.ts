export enum TableStatus {
  AVAILABLE = 'available',
  OCCUPIED = 'occupied',
  RESERVED = 'reserved',
  CLEANING = 'cleaning',
}

export interface Table {
  id: string;
  number: string;
  seatCount: number;
  status: TableStatus;
  area: string;
  remark?: string;
  orderId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum MenuItemStatus {
  AVAILABLE = 'available',
  SOLD_OUT = 'sold_out',
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  thumbnail?: string;
  description?: string;
  tags?: string[];
  status: MenuItemStatus;
  createdAt: Date;
  updatedAt: Date;
}

export enum OrderStatus {
  PENDING = 'pending',
  PREPARING = 'preparing',
  READY = 'ready',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export interface OrderItem {
  menuItemId: string;
  menuItemName: string;
  price: number;
  quantity: number;
  remark?: string;
}

export interface Order {
  id: string;
  tableId: string;
  tableNumber: string;
  items: OrderItem[];
  status: OrderStatus;
  totalAmount: number;
  remark?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Payment {
  id: string;
  orderId: string;
  amount: number;
  method: string;
  createdAt: Date;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  remark?: string;
}
