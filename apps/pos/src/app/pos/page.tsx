'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button, Card } from '@nilelink/ui';
import { cartStore } from '@/store/cart.store';

export default function POSHomePage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem('auth_token');
    setIsAuthenticated(!!token);

    // Load cart
    cartStore.loadFromLocal();
    const unsubscribe = cartStore.subscribe(() => {
      const items = cartStore.getItems();
      setCartCount(items.reduce((sum, item) => sum + item.quantity, 0));
    });
    const items = cartStore.getItems();
    setCartCount(items.reduce((sum, item) => sum + item.quantity, 0));

    return unsubscribe;
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    localStorage.removeItem('pos_session_id');
    cartStore.clear();
    setIsAuthenticated(false);
    router.push('/login');
  };

  if (!isAuthenticated) {
    router.push('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">NileLink POS</h1>
          <div className="flex items-center gap-4">
            <Link href="/checkout">
              <Button variant="outline">
                Cart ({cartCount})
              </Button>
            </Link>
            <Button variant="secondary" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <Card title="Quick Actions" className="col-span-full">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button onClick={() => router.push('/checkout')} fullWidth>
                New Order
              </Button>
              <Button variant="outline" onClick={() => router.push('/orders')} fullWidth>
                View Orders
              </Button>
              <Button variant="outline" onClick={() => router.push('/products')} fullWidth>
                Products
              </Button>
              <Button variant="outline" onClick={() => router.push('/sessions')} fullWidth>
                Sessions
              </Button>
            </div>
          </Card>

          {/* Stats Cards */}
          <Card title="Today's Sales">
            <p className="text-3xl font-bold text-green-600">$0.00</p>
            <p className="text-sm text-gray-500 mt-2">0 orders</p>
          </Card>

          <Card title="Current Session">
            <p className="text-lg font-semibold">Open</p>
            <p className="text-sm text-gray-500 mt-2">Started: Just now</p>
          </Card>

          <Card title="Cart Items">
            <p className="text-3xl font-bold">{cartCount}</p>
            <p className="text-sm text-gray-500 mt-2">items in cart</p>
          </Card>
        </div>
      </main>
    </div>
  );
}