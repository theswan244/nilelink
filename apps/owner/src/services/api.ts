// API service for Owner Super App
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

  // Analytics
  async getDashboard() {
    return this.request('/api/v1/analytics/dashboard');
  }

  async getRevenue(businessId?: string, period?: string) {
    const params = new URLSearchParams();
    if (businessId) params.append('businessId', businessId);
    if (period) params.append('period', period);
    return this.request(`/api/v1/analytics/revenue?${params.toString()}`);
  }

  async getProfit(businessId?: string, period?: string) {
    const params = new URLSearchParams();
    if (businessId) params.append('businessId', businessId);
    if (period) params.append('period', period);
    return this.request(`/api/v1/analytics/profit?${params.toString()}`);
  }

  // AI Assistant
  async askAI(query: string, context?: Record<string, unknown>) {
    return this.request('/api/v1/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ query, context, type: 'analysis' }),
    });
  }

  async analyzeProfitDrop(businessId: string, period: { start: Date; end: Date }, previousPeriod: { start: Date; end: Date }) {
    return this.request('/api/v1/ai/analyze-profit', {
      method: 'POST',
      body: JSON.stringify({ businessId, period, previousPeriod }),
    });
  }

  // Businesses
  async getBusinesses() {
    return this.request('/api/v1/businesses');
  }

  async getBranches(businessId: string) {
    return this.request(`/api/v1/businesses/${businessId}/branches`);
  }
}

export const api = new APIClient();

