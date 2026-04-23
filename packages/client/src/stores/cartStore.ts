import { create } from 'zustand';
import { CartItem, MenuItem, Table } from '../types';

interface CartStore {
  table: Table | null;
  items: CartItem[];
  remark: string;
  
  setTable: (table: Table | null) => void;
  addItem: (menuItem: MenuItem, quantity?: number) => void;
  removeItem: (menuItemId: string) => void;
  updateItemQuantity: (menuItemId: string, quantity: number) => void;
  updateItemRemark: (menuItemId: string, remark: string) => void;
  setRemark: (remark: string) => void;
  clearCart: () => void;
  getTotalAmount: () => number;
  getTotalQuantity: () => number;
}

export const useCartStore = create<CartStore>((set, get) => ({
  table: null,
  items: [],
  remark: '',

  setTable: (table) => set({ table }),

  addItem: (menuItem, quantity = 1) => {
    const { items } = get();
    const existingIndex = items.findIndex(
      (item) => item.menuItem.id === menuItem.id
    );

    if (existingIndex >= 0) {
      const newItems = [...items];
      newItems[existingIndex].quantity += quantity;
      set({ items: newItems });
    } else {
      set({
        items: [...items, { menuItem, quantity, remark: '' }],
      });
    }
  },

  removeItem: (menuItemId) => {
    const { items } = get();
    set({
      items: items.filter((item) => item.menuItem.id !== menuItemId),
    });
  },

  updateItemQuantity: (menuItemId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(menuItemId);
      return;
    }
    const { items } = get();
    set({
      items: items.map((item) =>
        item.menuItem.id === menuItemId ? { ...item, quantity } : item
      ),
    });
  },

  updateItemRemark: (menuItemId, remark) => {
    const { items } = get();
    set({
      items: items.map((item) =>
        item.menuItem.id === menuItemId ? { ...item, remark } : item
      ),
    });
  },

  setRemark: (remark) => set({ remark }),

  clearCart: () => set({ table: null, items: [], remark: '' }),

  getTotalAmount: () => {
    const { items } = get();
    return items.reduce(
      (total, item) => total + item.menuItem.price * item.quantity,
      0
    );
  },

  getTotalQuantity: () => {
    const { items } = get();
    return items.reduce((total, item) => total + item.quantity, 0);
  },
}));
