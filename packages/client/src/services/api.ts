import axios from 'axios';
import { Table, MenuItem, Order, OrderStatus, Payment } from '../types';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const tableApi = {
  getAll: () => api.get<Table[]>('/tables'),
  getById: (id: string) => api.get<Table>(`/tables/${id}`),
  create: (data: Omit<Table, 'id' | 'createdAt' | 'updatedAt'>) =>
    api.post<Table>('/tables', data),
  update: (id: string, data: Partial<Table>) =>
    api.put<Table>(`/tables/${id}`, data),
  delete: (id: string) => api.delete(`/tables/${id}`),
  openTable: (id: string) => api.post<Table>(`/tables/${id}/open`),
  closeTable: (id: string) => api.post<Table>(`/tables/${id}/close`),
};

export const menuApi = {
  getAll: () => api.get<MenuItem[]>('/menus'),
  getById: (id: string) => api.get<MenuItem>(`/menus/${id}`),
  getByCategory: (category: string) =>
    api.get<MenuItem[]>(`/menus/category/${category}`),
  create: (data: Omit<MenuItem, 'id' | 'createdAt' | 'updatedAt'>) =>
    api.post<MenuItem>('/menus', data),
  update: (id: string, data: Partial<MenuItem>) =>
    api.put<MenuItem>(`/menus/${id}`, data),
  delete: (id: string) => api.delete(`/menus/${id}`),
};

export const orderApi = {
  getAll: () => api.get<Order[]>('/orders'),
  getById: (id: string) => api.get<Order>(`/orders/${id}`),
  getByTable: (tableId: string) =>
    api.get<Order[]>(`/orders/table/${tableId}`),
  create: (data: {
    tableId: string;
    items: { menuItemId: string; quantity: number; remark?: string }[];
    remark?: string;
  }) => api.post<Order>('/orders', data),
  updateStatus: (id: string, status: OrderStatus) =>
    api.patch<Order>(`/orders/${id}/status`, { status }),
  addItems: (id: string, items: { menuItemId: string; quantity: number; remark?: string }[]) =>
    api.patch<Order>(`/orders/${id}/add-items`, { items }),
};

export const paymentApi = {
  create: (data: { orderId: string; amount: number; method: string }) =>
    api.post<Payment>('/payments', data),
  getByOrder: (orderId: string) =>
    api.get<Payment[]>(`/payments/order/${orderId}`),
};

export default api;
