'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card, Loading } from '@nilelink/ui';
import { api } from '@/services/api';

interface DeliveryOrder {
  id: string;
  orderId: string;
  status: string;
  trackingNumber: string;
  pickupAddress: unknown;
  deliveryAddress: unknown;
  estimatedTime?: Date;
  driverId?: string;
}

export default function DeliveryDashboard() {
  const router = useRouter();
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);
  const [myOrders, setMyOrders] = useState<DeliveryOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'pending' | 'my-orders'>('pending');

  useEffect(() => {
    checkAuth();
    loadOrders();
  }, []);

  const checkAuth = () => {
    if (typeof window === 'undefined') return;
    const token = localStorage.getItem('auth_token');
    if (!token) {
      router.push('/login');
    }
  };

  const loadOrders = async () => {
    try {
      setIsLoading(true);
      const [pending, my] = await Promise.all([
        api.getPendingOrders(),
        api.getMyOrders(),
      ]);
      setOrders(pending || []);
      setMyOrders(my || []);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAssign = async (orderId: string) => {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      await api.assignDriver(orderId, user.id);
      await loadOrders();
    } catch (error) {
      alert('Failed to assign order');
    }
  };

  const handleUpdateStatus = async (orderId: string, status: string) => {
    try {
      await api.updateStatus(orderId, status);
      await loadOrders();
    } catch (error) {
      alert('Failed to update status');
    }
  };

  const handlePOD = async (orderId: string) => {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      await api.recordProofOfDelivery(orderId, {
        deliveredAt: new Date(),
        deliveredBy: user.id,
        recipientName: 'Customer',
        notes: 'Delivered successfully',
      });
      await loadOrders();
    } catch (error) {
      alert('Failed to record proof of delivery');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  const displayOrders = activeTab === 'pending' ? orders : myOrders;

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Delivery Dashboard</h1>
            <p className="text-gray-600 mt-2">Manage deliveries and track orders</p>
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
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'pending'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Pending Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('my-orders')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'my-orders'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            My Orders ({myOrders.length})
          </button>
        </div>

        <div className="grid gap-4">
          {displayOrders.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-gray-500">No orders available</p>
            </Card>
          ) : (
            displayOrders.map((order) => (
              <Card key={order.id} className="p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-2">
                      <h3 className="text-lg font-semibold">Order #{order.trackingNumber}</h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        order.status === 'assigned' ? 'bg-blue-100 text-blue-800' :
                        order.status === 'in_transit' ? 'bg-purple-100 text-purple-800' :
                        order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {order.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">Order ID: {order.orderId}</p>
                    {order.estimatedTime && (
                      <p className="text-sm text-gray-600">
                        Estimated: {new Date(order.estimatedTime).toLocaleString()}
                      </p>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    {activeTab === 'pending' && !order.driverId && (
                      <Button onClick={() => handleAssign(order.id)} size="sm">
                        Assign to Me
                      </Button>
                    )}
                    {activeTab === 'my-orders' && order.status === 'assigned' && (
                      <>
                        <Button onClick={() => handleUpdateStatus(order.id, 'in_transit')} size="sm" variant="secondary">
                          Start Delivery
                        </Button>
                        <Button onClick={() => handlePOD(order.id)} size="sm">
                          Mark Delivered
                        </Button>
                      </>
                    )}
                    {activeTab === 'my-orders' && order.status === 'in_transit' && (
                      <Button onClick={() => handlePOD(order.id)} size="sm">
                        Complete Delivery
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
