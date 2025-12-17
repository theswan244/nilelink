'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card, Loading } from '@nilelink/ui';
import { api } from '@/services/api';

export default function OwnerDashboard() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState({
    totalRevenue: 0,
    totalProfit: 0,
    totalOrders: 0,
    businesses: [] as unknown[],
  });
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isAILoading, setIsAILoading] = useState(false);

  useEffect(() => {
    checkAuth();
    loadDashboard();
  }, []);

  const checkAuth = () => {
    if (typeof window === 'undefined') return;
    const token = localStorage.getItem('auth_token');
    if (!token) {
      router.push('/login');
    }
  };

  const loadDashboard = async () => {
    try {
      setIsLoading(true);
      const data = await api.getDashboard();
      setDashboard(data || { totalRevenue: 0, totalProfit: 0, totalOrders: 0, businesses: [] });
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAIQuery = async () => {
    if (!aiQuery.trim()) return;
    
    try {
      setIsAILoading(true);
      const response = await api.askAI(aiQuery);
      setAiResponse(response.response || 'No response');
    } catch (error) {
      setAiResponse('Failed to get AI response');
    } finally {
      setIsAILoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Owner Super App</h1>
            <p className="text-gray-600 mt-2">Your Control Tower</p>
          </div>
          <Button onClick={() => {
            localStorage.clear();
            router.push('/login');
          }}>
            Logout
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-2 text-gray-600">Total Revenue</h3>
            <p className="text-3xl font-bold text-green-600">
              ${dashboard.totalRevenue.toFixed(2)}
            </p>
          </Card>
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-2 text-gray-600">Total Profit</h3>
            <p className="text-3xl font-bold text-blue-600">
              ${dashboard.totalProfit.toFixed(2)}
            </p>
          </Card>
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-2 text-gray-600">Total Orders</h3>
            <p className="text-3xl font-bold text-purple-600">
              {dashboard.totalOrders}
            </p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">AI Assistant</h2>
            <div className="space-y-4">
              <div>
                <textarea
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  placeholder="Ask questions like: 'Why did profit drop?' or 'Should I open a new branch?'"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  rows={4}
                />
              </div>
              <Button onClick={handleAIQuery} isLoading={isAILoading} fullWidth>
                Ask AI
              </Button>
              {aiResponse && (
                <div className="mt-4 p-4 bg-purple-50 rounded-lg">
                  <p className="text-gray-800">{aiResponse}</p>
                </div>
              )}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-4">Businesses</h2>
            {dashboard.businesses.length === 0 ? (
              <p className="text-gray-500">No businesses available</p>
            ) : (
              <div className="space-y-4">
                {dashboard.businesses.map((business: any) => (
                  <div key={business.id} className="p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-semibold">{business.name}</h3>
                    <p className="text-sm text-gray-600">{business.branches?.length || 0} branches</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </main>
  );
}
