// API service for Supplier app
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

  // Products
  async getProducts() {
    return this.request('/api/v1/inventory/products');
  }

  async createProduct(productData: unknown) {
    return this.request('/api/v1/inventory/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  }

  async updateProduct(productId: string, productData: unknown) {
    return this.request(`/api/v1/inventory/products/${productId}`, {
      method: 'PATCH',
      body: JSON.stringify(productData),
    });
  }

  // Orders
  async getOrders() {
    return this.request('/api/v1/orders');
  }

  async updateOrderStatus(orderId: string, status: string) {
    return this.request(`/api/v1/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  // Contracts
  async getContracts() {
    // Placeholder - would call contract service
    return [];
  }

  // Analytics
  async getAnalytics() {
    // Placeholder - would call analytics service
    return {
      totalOrders: 0,
      totalRevenue: 0,
      topProducts: [],
    };
  }
}

export const api = new APIClient();

