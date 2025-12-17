'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button, Card } from '@nilelink/ui';
import { api } from '@/services/api';

export default function HomePage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [wallet, setWallet] = useState<{ balance: number } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    setIsAuthenticated(!!token);

    if (token) {
      loadWallet();
    } else {
      router.push('/login');
    }
  }, [router]);

  const loadWallet = async () => {
    try {
      const walletData = await api.getWallet();
      setWallet(walletData);
    } catch (error) {
      console.error('Error loading wallet:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    router.push('/login');
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            NileLink
          </h1>
          <div className="flex items-center gap-4">
            {wallet && (
              <div className="text-sm">
                <span className="text-gray-600">Wallet: </span>
                <span className="font-semibold">${wallet.balance.toFixed(2)}</span>
              </div>
            )}
            <Link href="/orders">
              <Button variant="outline" size="sm">Orders</Button>
            </Link>
            <Button variant="secondary" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1">
            <Link href="/feed" className="px-4 py-3 border-b-2 border-blue-600 text-blue-600 font-medium">
              Feed
            </Link>
            <Link href="/discover" className="px-4 py-3 text-gray-600 hover:text-gray-900">
              Discover
            </Link>
            <Link href="/orders" className="px-4 py-3 text-gray-600 hover:text-gray-900">
              My Orders
            </Link>
            <Link href="/wallet" className="px-4 py-3 text-gray-600 hover:text-gray-900">
              Wallet
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card title="Quick Actions">
            <div className="space-y-2">
              <Link href="/discover">
                <Button fullWidth variant="outline">Find Food</Button>
              </Link>
              <Link href="/feed">
                <Button fullWidth variant="outline">Browse Feed</Button>
              </Link>
              <Link href="/orders">
                <Button fullWidth variant="outline">My Orders</Button>
              </Link>
            </div>
          </Card>

          <Card title="Wallet Balance">
            <p className="text-3xl font-bold text-green-600">
              ${wallet?.balance.toFixed(2) || '0.00'}
            </p>
            <Link href="/wallet">
              <Button variant="outline" size="sm" className="mt-4">
                Manage Wallet
              </Button>
            </Link>
          </Card>

          <Card title="Loyalty Points">
            <p className="text-3xl font-bold text-purple-600">0</p>
            <p className="text-sm text-gray-500 mt-2">Bronze Tier</p>
          </Card>
        </div>

        <Card title="Trending Now">
          <p className="text-gray-500 text-center py-8">
            Discover trending restaurants and creators
          </p>
          <Link href="/feed">
            <Button fullWidth>Explore Feed</Button>
          </Link>
        </Card>
      </main>
    </div>
  );
}

