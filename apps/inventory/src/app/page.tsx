'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card, Loading } from '@nilelink/ui';
import { api } from '@/services/api';

interface InventoryItem {
  id: string;
  productId: string;
  productName: string;
  warehouseId: string;
  warehouseName: string;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  reorderPoint?: number;
  maxStock?: number;
}

export default function InventoryDashboard() {
  const router = useRouter();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [lowStockItems, setLowStockItems] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'low-stock' | 'forecasting'>('all');

  useEffect(() => {
    checkAuth();
    loadData();
  }, []);

  const checkAuth = () => {
    if (typeof window === 'undefined') return;
    const token = localStorage.getItem('auth_token');
    if (!token) {
      router.push('/login');
    }
  };

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [itemsData, lowStockData] = await Promise.all([
        api.getInventoryItems(),
        api.getLowStockItems(),
      ]);
      setItems(itemsData || []);
      setLowStockItems(lowStockData || []);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  const displayItems = activeTab === 'low-stock' ? lowStockItems : items;

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Inventory OS</h1>
            <p className="text-gray-600 mt-2">The Intelligence of Stock</p>
          </div>
          <Button onClick={() => {
            localStorage.clear();
            router.push('/login');
          }}>
            Logout
          </Button>
        </div>

        <div className="flex space-x-4 mb-6 border-b">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'all'
                ? 'border-b-2 border-indigo-600 text-indigo-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            All Items ({items.length})
          </button>
          <button
            onClick={() => setActiveTab('low-stock')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'low-stock'
                ? 'border-b-2 border-indigo-600 text-indigo-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Low Stock ({lowStockItems.length})
          </button>
          <button
            onClick={() => setActiveTab('forecasting')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'forecasting'
                ? 'border-b-2 border-indigo-600 text-indigo-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Forecasting
          </button>
        </div>

        {activeTab === 'forecasting' && (
          <Card className="p-8 text-center">
            <p className="text-gray-500 mb-4">AI Demand Forecasting</p>
            <p className="text-sm text-gray-400">
              Select an item to view demand forecast and reorder suggestions
            </p>
          </Card>
        )}

        {(activeTab === 'all' || activeTab === 'low-stock') && (
          <div className="grid gap-4">
            {displayItems.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-gray-500">No items available</p>
              </Card>
            ) : (
              displayItems.map((item) => (
                <Card key={item.id} className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold">{item.productName}</h3>
                      <p className="text-sm text-gray-600">Warehouse: {item.warehouseName}</p>
                      <div className="mt-2 flex items-center space-x-4">
                        <div>
                          <span className="text-sm text-gray-600">Available: </span>
                          <span className={`text-lg font-bold ${
                            item.availableQuantity < (item.reorderPoint || 10)
                              ? 'text-red-600' : 'text-green-600'
                          }`}>
                            {item.availableQuantity}
                          </span>
                        </div>
                        <div>
                          <span className="text-sm text-gray-600">Total: </span>
                          <span className="text-lg font-bold">{item.quantity}</span>
                        </div>
                        {item.reorderPoint && (
                          <div>
                            <span className="text-sm text-gray-600">Reorder Point: </span>
                            <span className="text-lg font-bold">{item.reorderPoint}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="secondary">
                        Adjust
                      </Button>
                      <Button size="sm" variant="secondary">
                        Transfer
                      </Button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}
      </div>
    </main>
  );
}
