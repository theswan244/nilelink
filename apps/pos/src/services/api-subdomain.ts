/**
 * API Client with Subdomain Support
 * 
 * This utility configures the API endpoint based on the environment
 * and supports both local development and production subdomains.
 */

/**
 * Determine the API base URL based on environment
 */
export function getAPIBaseURL(): string {
  // Codespaces forwarded port
  if (typeof window !== 'undefined' && window.location.hostname.includes('github.dev')) {
    return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
  }

  // Production subdomains
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    
    // Support subdomain routing
    if (hostname === 'api.nilelink.app') {
      return 'http://api.nilelink.app:4000';
    }
    
    if (hostname.includes('nilelink.app')) {
      return 'http://api.nilelink.app:4000';
    }
  }

  // Default to environment variable or localhost
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
}

/**
 * Service URLs for direct service communication
 */
export const SERVICE_URLS = {
  identity: process.env.NEXT_PUBLIC_IDENTITY_URL || `${getAPIBaseURL()}/api/v1/auth`,
  orders: process.env.NEXT_PUBLIC_ORDERS_URL || `${getAPIBaseURL()}/api/v1/orders`,
  inventory: process.env.NEXT_PUBLIC_INVENTORY_URL || `${getAPIBaseURL()}/api/v1/inventory`,
  payments: process.env.NEXT_PUBLIC_PAYMENTS_URL || `${getAPIBaseURL()}/api/v1/payments`,
  deliveries: process.env.NEXT_PUBLIC_DELIVERIES_URL || `${getAPIBaseURL()}/api/v1/deliveries`,
  ai: process.env.NEXT_PUBLIC_AI_URL || `${getAPIBaseURL()}/api/v1/ai`,
};

/**
 * Enhanced API Client with error handling and retry logic
 */
export class EnhancedAPIClient {
  private baseURL: string;
  private maxRetries = 3;
  private retryDelay = 1000;

  constructor(baseURL?: string) {
    this.baseURL = baseURL || getAPIBaseURL();
  }

  private getAuthToken(): string | null {
    if (typeof window === 'undefined') return null;
    try {
      return localStorage.getItem('auth_token');
    } catch {
      return null;
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    retryCount = 0
  ): Promise<T> {
    const token = this.getAuthToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        ...options,
        headers,
      });

      if (!response.ok) {
        // Retry on server errors
        if (response.status >= 500 && retryCount < this.maxRetries) {
          await new Promise(resolve => setTimeout(resolve, this.retryDelay * (retryCount + 1)));
          return this.request<T>(endpoint, options, retryCount + 1);
        }

        const error = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      return data.data || data;
    } catch (error) {
      if (retryCount < this.maxRetries && error instanceof Error && !error.message.includes('HTTP 4')) {
        await new Promise(resolve => setTimeout(resolve, this.retryDelay * (retryCount + 1)));
        return this.request<T>(endpoint, options, retryCount + 1);
      }
      throw error;
    }
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, body: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async put<T>(endpoint: string, body: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async patch<T>(endpoint: string, body: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

// Export singleton instance
export const apiClient = new EnhancedAPIClient();
