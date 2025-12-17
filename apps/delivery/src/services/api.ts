// API service for Delivery app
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

  // Delivery Orders
  async getPendingOrders() {
    return this.request('/api/v1/deliveries/pending');
  }

  async getMyOrders(status?: string) {
    const params = status ? `?status=${status}` : '';
    return this.request(`/api/v1/deliveries/my${params}`);
  }

  async assignDriver(deliveryOrderId: string, driverId: string) {
    return this.request(`/api/v1/deliveries/${deliveryOrderId}/assign`, {
      method: 'POST',
      body: JSON.stringify({ driverId }),
    });
  }

  async updateStatus(deliveryOrderId: string, status: string, data?: unknown) {
    return this.request(`/api/v1/deliveries/${deliveryOrderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, ...data }),
    });
  }

  async recordProofOfDelivery(deliveryOrderId: string, proof: {
    deliveredAt: Date;
    deliveredBy: string;
    recipientName?: string;
    signature?: string;
    photos?: string[];
    notes?: string;
    gpsLocation?: { lat: number; lng: number; accuracy: number };
  }) {
    return this.request(`/api/v1/deliveries/${deliveryOrderId}/pod`, {
      method: 'POST',
      body: JSON.stringify(proof),
    });
  }

  async optimizeRoute(deliveryOrderIds: string[]) {
    return this.request('/api/v1/deliveries/optimize-route', {
      method: 'POST',
      body: JSON.stringify({ deliveryOrderIds }),
    });
  }

  // Wallet
  async getWallet() {
    return this.request('/api/v1/payments/wallet');
  }
}

export const api = new APIClient();

