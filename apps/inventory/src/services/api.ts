// API service for Inventory OS app
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

class APIClient {
  private getAuthToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('auth_token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getAuthToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.data || data;
  }

  // Auth
  async login(email: string, password: string, tenantId?: string) {
    return this.request('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, tenantId }),
    });
  }

  async register(data: { email: string; password: string; name: string; role: string; tenantId?: string }) {
    return this.request('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Inventory
  async getInventoryItems() {
    return this.request('/api/v1/inventory/items');
  }

  async getInventoryItem(itemId: string) {
    return this.request(`/api/v1/inventory/items/${itemId}`);
  }

  async adjustStock(itemId: string, quantity: number, reason: string) {
    return this.request(`/api/v1/inventory/items/${itemId}/adjust`, {
      method: 'POST',
      body: JSON.stringify({ quantity, reason }),
    });
  }

  async getStockMovements(itemId?: string) {
    const params = itemId ? `?itemId=${itemId}` : '';
    return this.request(`/api/v1/inventory/movements${params}`);
  }

  async getLowStockItems() {
    return this.request('/api/v1/inventory/low-stock');
  }

  // Forecasting
  async getForecast(productId: string, period: number) {
    return this.request('/api/v1/ai/forecast', {
      method: 'POST',
      body: JSON.stringify({ productId, period }),
    });
  }

  // Transfers
  async createTransfer(data: {
    fromWarehouseId: string;
    toWarehouseId: string;
    itemId: string;
    quantity: number;
  }) {
    return this.request('/api/v1/inventory/transfers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}

export const api = new APIClient();

