// Cart state management (using simple state, can be replaced with Zustand/Redux)

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  modifiers?: Array<{ id: string; name: string; price: number }>;
  notes?: string;
}

class CartStore {
  private items: CartItem[] = [];
  private listeners: Array<() => void> = [];

  getItems(): CartItem[] {
    return [...this.items];
  }

  addItem(item: CartItem): void {
    const existing = this.items.find((i) => i.productId === item.productId);
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      this.items.push({ ...item });
    }
    this.notify();
    this.saveToLocal();
  }

  removeItem(productId: string): void {
    this.items = this.items.filter((i) => i.productId !== productId);
    this.notify();
    this.saveToLocal();
  }

  updateQuantity(productId: string, quantity: number): void {
    const item = this.items.find((i) => i.productId === productId);
    if (item) {
      if (quantity <= 0) {
        this.removeItem(productId);
      } else {
        item.quantity = quantity;
        this.notify();
        this.saveToLocal();
      }
    }
  }

  clear(): void {
    this.items = [];
    this.notify();
    this.saveToLocal();
  }

  getTotal(): number {
    return this.items.reduce((total, item) => {
      const itemTotal = item.price * item.quantity;
      const modifiersTotal = (item.modifiers || []).reduce((sum, mod) => sum + mod.price, 0) * item.quantity;
      return total + itemTotal + modifiersTotal;
    }, 0);
  }

  getSubtotal(): number {
    return this.getTotal();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify(): void {
    this.listeners.forEach((listener) => listener());
  }

  private saveToLocal(): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('pos_cart', JSON.stringify(this.items));
    }
  }

  loadFromLocal(): void {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('pos_cart');
      if (saved) {
        try {
          this.items = JSON.parse(saved);
          this.notify();
        } catch (error) {
          console.error('Error loading cart from localStorage:', error);
        }
      }
    }
  }
}

export const cartStore = new CartStore();

