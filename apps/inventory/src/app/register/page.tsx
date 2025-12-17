'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Input } from '@nilelink/ui';
import { api } from '@/services/api';

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'inventory_manager',
    tenantId: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await api.register({
        ...formData,
        tenantId: formData.tenantId || undefined,
      });
      
      if (response.token?.accessToken) {
        localStorage.setItem('auth_token', response.token.accessToken);
        localStorage.setItem('refresh_token', response.token.refreshToken);
        localStorage.setItem('user', JSON.stringify(response.user));
        router.push('/');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-4xl font-bold text-center mb-2 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          NileLink Inventory OS
        </h1>
        <p className="text-center text-gray-600 mb-8">Register as Inventory Manager</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="text"
            label="Full Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          
          <Input
            type="email"
            label="Email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            autoComplete="email"
          />
          
          <Input
            type="password"
            label="Password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
            autoComplete="new-password"
          />
          
          <Input
            type="text"
            label="Tenant ID (Optional)"
            value={formData.tenantId}
            onChange={(e) => setFormData({ ...formData, tenantId: e.target.value })}
            helperText="Leave empty for default tenant"
          />
          
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
          
          <Button
            type="submit"
            fullWidth
            isLoading={isLoading}
            disabled={!formData.email || !formData.password || !formData.name}
            size="lg"
          >
            Register
          </Button>
        </form>
        
        <div className="mt-6 text-center">
          <a href="/login" className="text-blue-600 hover:underline text-sm">
            Already have an account? Login
          </a>
        </div>
      </div>
    </div>
  );
}

