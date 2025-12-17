'use client';

import { useState } from 'react';
import { Card, Input, Button } from '@nilelink/ui';
import { api } from '@/services/api';

interface Business {
  id: string;
  name: string;
  type: string;
  address: string;
  rating: number;
  reviewCount: number;
  imageUrl?: string;
  isOpen: boolean;
  distance?: number;
  deliveryAvailable: boolean;
  pickupAvailable: boolean;
}

export default function DiscoverPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async () => {
    setIsLoading(true);
    try {
      // In production, call discovery API
      const mockBusinesses: Business[] = [
        {
          id: 'biz-1',
          name: 'Downtown Cafe',
          type: 'restaurant',
          address: '123 Main St',
          rating: 4.5,
          reviewCount: 234,
          isOpen: true,
          distance: 0.5,
          deliveryAvailable: true,
          pickupAvailable: true,
        },
        {
          id: 'biz-2',
          name: 'Fresh Market',
          type: 'supermarket',
          address: '456 Oak Ave',
          rating: 4.8,
          reviewCount: 567,
          isOpen: true,
          distance: 1.2,
          deliveryAvailable: true,
          pickupAvailable: true,
        },
      ];
      setBusinesses(mockBusinesses);
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold mb-4">Discover</h1>
          <div className="flex gap-2">
            <Input
              placeholder="Search restaurants, cafes, stores..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1"
            />
            <Button onClick={handleSearch} isLoading={isLoading}>
              Search
            </Button>
          </div>
        </div>
      </header>

      {/* Results */}
      <main className="max-w-7xl mx-auto p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {businesses.map((business) => (
            <Card
              key={business.id}
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => window.location.href = `/business/${business.id}`}
            >
              <div className="aspect-video bg-gray-200 rounded-lg mb-4 flex items-center justify-center">
                {business.imageUrl ? (
                  <img src={business.imageUrl} alt={business.name} className="w-full h-full object-cover rounded-lg" />
                ) : (
                  <span className="text-gray-400">📷</span>
                )}
              </div>
              
              <h3 className="font-semibold text-lg mb-1">{business.name}</h3>
              <p className="text-sm text-gray-500 mb-2">{business.address}</p>
              
              <div className="flex items-center gap-4 mb-3">
                <div className="flex items-center gap-1">
                  <span>⭐</span>
                  <span className="font-medium">{business.rating}</span>
                  <span className="text-gray-500 text-sm">({business.reviewCount})</span>
                </div>
                {business.distance && (
                  <span className="text-gray-500 text-sm">{business.distance} km away</span>
                )}
              </div>

              <div className="flex gap-2">
                {business.deliveryAvailable && (
                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                    Delivery
                  </span>
                )}
                {business.pickupAvailable && (
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                    Pickup
                  </span>
                )}
                <span className={`px-2 py-1 rounded text-xs ${
                  business.isOpen ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {business.isOpen ? 'Open' : 'Closed'}
                </span>
              </div>
            </Card>
          ))}
        </div>

        {businesses.length === 0 && !isLoading && (
          <Card>
            <p className="text-center text-gray-500 py-8">
              Search for restaurants, cafes, or stores to discover
            </p>
          </Card>
        )}
      </main>
    </div>
  );
}

