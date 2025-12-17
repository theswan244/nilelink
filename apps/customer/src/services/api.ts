// API service for Customer app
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

  // Orders
  async createOrder(orderData: unknown) {
    return this.request('/api/v1/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async getOrders() {
    return this.request('/api/v1/orders');
  }

  // Content
  async getFeed(type: 'for_you' | 'following' | 'trending' | 'local' = 'for_you') {
    // Placeholder - would call content service
    return [];
  }

  // Recommendations
  async getRecommendations(type: 'business' | 'content' | 'product' | 'creator') {
    return this.request('/api/v1/ai/recommend', {
      method: 'POST',
      body: JSON.stringify({ type }),
    });
  }

  // Wallet
  async getWallet() {
    return this.request('/api/v1/payments/wallet');
  }
}

export const api = new APIClient();

