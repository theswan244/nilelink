'use client';

import { useState, useEffect } from 'react';
import { Card, Loading } from '@nilelink/ui';
import { api } from '@/services/api';

interface ContentItem {
  id: string;
  creatorId: string;
  creatorName: string;
  type: 'short_video' | 'photo' | 'post';
  title?: string;
  description?: string;
  media: Array<{ url: string; type: string }>;
  engagement: {
    likes: number;
    comments: number;
    shares: number;
  };
  businessId?: string;
  businessName?: string;
  products?: Array<{ id: string; name: string; price: number }>;
}

export default function FeedPage() {
  const [feed, setFeed] = useState<ContentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [feedType, setFeedType] = useState<'for_you' | 'following' | 'trending' | 'local'>('for_you');

  useEffect(() => {
    loadFeed();
  }, [feedType]);

  const loadFeed = async () => {
    setIsLoading(true);
    try {
      // In production, this would fetch from content service
      // For now, using mock data
      const mockFeed: ContentItem[] = [
        {
          id: '1',
          creatorId: 'creator-1',
          creatorName: 'Food Explorer',
          type: 'short_video',
          title: 'Amazing Pizza!',
          description: 'Check out this incredible pizza from Downtown Cafe',
          media: [{ url: '/placeholder.jpg', type: 'video' }],
          engagement: { likes: 1200, comments: 45, shares: 12 },
          businessId: 'biz-1',
          businessName: 'Downtown Cafe',
          products: [{ id: 'prod-1', name: 'Margherita Pizza', price: 15.99 }],
        },
      ];
      setFeed(mockFeed);
    } catch (error) {
      console.error('Error loading feed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLike = (contentId: string) => {
    // In production, call API to like content
    console.log('Like content:', contentId);
  };

  const handleOrder = (productId: string, businessId: string) => {
    // Navigate to order page
    window.location.href = `/order?productId=${productId}&businessId=${businessId}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loading text="Loading feed..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex gap-2">
            {(['for_you', 'following', 'trending', 'local'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setFeedType(type)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  feedType === type
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {type.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Feed */}
      <main className="max-w-4xl mx-auto p-4 space-y-6">
        {feed.length === 0 ? (
          <Card>
            <p className="text-center text-gray-500 py-8">No content available</p>
          </Card>
        ) : (
          feed.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              {/* Creator Info */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                  {item.creatorName[0]}
                </div>
                <div>
                  <p className="font-semibold">{item.creatorName}</p>
                  {item.businessName && (
                    <p className="text-sm text-gray-500">@{item.businessName}</p>
                  )}
                </div>
              </div>

              {/* Content */}
              {item.title && <h3 className="text-lg font-semibold mb-2">{item.title}</h3>}
              {item.description && <p className="text-gray-700 mb-4">{item.description}</p>}

              {/* Media Placeholder */}
              <div className="bg-gray-200 rounded-lg h-64 mb-4 flex items-center justify-center">
                <span className="text-gray-500">
                  {item.type === 'short_video' ? '📹 Video' : '📷 Photo'}
                </span>
              </div>

              {/* Products */}
              {item.products && item.products.length > 0 && (
                <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                  <p className="font-semibold mb-2">Order from this content:</p>
                  {item.products.map((product) => (
                    <div key={product.id} className="flex justify-between items-center mb-2">
                      <span>{product.name}</span>
                      <div className="flex items-center gap-4">
                        <span className="font-semibold">${product.price.toFixed(2)}</span>
                        <button
                          onClick={() => handleOrder(product.id, item.businessId!)}
                          className="px-4 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                        >
                          Order
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Engagement */}
              <div className="flex items-center gap-6 pt-4 border-t">
                <button
                  onClick={() => handleLike(item.id)}
                  className="flex items-center gap-2 text-gray-600 hover:text-red-600"
                >
                  <span>❤️</span>
                  <span>{item.engagement.likes}</span>
                </button>
                <button className="flex items-center gap-2 text-gray-600 hover:text-blue-600">
                  <span>💬</span>
                  <span>{item.engagement.comments}</span>
                </button>
                <button className="flex items-center gap-2 text-gray-600 hover:text-green-600">
                  <span>📤</span>
                  <span>{item.engagement.shares}</span>
                </button>
              </div>
            </Card>
          ))
        )}
      </main>
    </div>
  );
}

