import { useState, useEffect } from 'react';

const apps = [
  { 
    name: 'POS System', 
    url: 'https://pos.nilelink.app', 
    icon: '💳',
    description: 'Point of Sale System',
    color: 'from-blue-500 to-blue-600'
  },
  { 
    name: 'Customer Portal', 
    url: 'https://customer.nilelink.app', 
    icon: '🛍️',
    description: 'Customer Shopping App',
    color: 'from-green-500 to-green-600'
  },
  { 
    name: 'Delivery Dashboard', 
    url: 'https://delivery.nilelink.app', 
    icon: '🚚',
    description: 'Delivery Tracking',
    color: 'from-orange-500 to-orange-600'
  },
  { 
    name: 'Inventory System', 
    url: 'https://inventory.nilelink.app', 
    icon: '📦',
    description: 'Stock Management',
    color: 'from-purple-500 to-purple-600'
  },
  { 
    name: 'Owner Dashboard', 
    url: 'https://owner.nilelink.app', 
    icon: '👔',
    description: 'Business Analytics',
    color: 'from-red-500 to-red-600'
  },
  { 
    name: 'Supplier Portal', 
    url: 'https://supplier.nilelink.app', 
    icon: '🏭',
    description: 'Supplier Management',
    color: 'from-indigo-500 to-indigo-600'
  },
];

export default function Home() {
  const [health, setHealth] = useState({
    api: false,
    loading: true
  });

  useEffect(() => {
    // Check API health
    fetch('https://api.nilelink.app/health', { 
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    })
      .then(res => res.ok && setHealth(prev => ({ ...prev, api: true })))
      .catch(() => setHealth(prev => ({ ...prev, api: false })))
      .finally(() => setHealth(prev => ({ ...prev, loading: false })));
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-900/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-4xl">🌟</div>
              <div>
                <h1 className="text-3xl font-bold text-white">NileLink</h1>
                <p className="text-sm text-slate-400">Platform</p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${health.api ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-sm text-slate-300">
                  {health.loading ? 'Checking...' : health.api ? 'All Systems Operational' : 'API Unavailable'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-white mb-4">
            Welcome to NileLink Platform
          </h2>
          <p className="text-xl text-slate-300 mb-2">
            Unified e-commerce ecosystem for all stakeholders
          </p>
          <p className="text-slate-400">
            Select an application below to get started
          </p>
        </div>

        {/* Apps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {apps.map((app) => (
            <a
              key={app.url}
              href={app.url}
              className="group relative overflow-hidden rounded-xl bg-slate-800 border border-slate-700 hover:border-slate-500 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1"
            >
              {/* Gradient Background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${app.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
              
              {/* Content */}
              <div className="relative p-8">
                <div className="text-5xl mb-4">{app.icon}</div>
                <h3 className="text-xl font-bold text-white mb-2">
                  {app.name}
                </h3>
                <p className="text-slate-400 text-sm mb-4">
                  {app.description}
                </p>
                <div className="flex items-center gap-2 text-sm font-medium text-slate-300 group-hover:text-white transition-colors">
                  Access App
                  <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </div>
              </div>
            </a>
          ))}
        </div>

        {/* API Reference Section */}
        <div className="rounded-xl bg-slate-800 border border-slate-700 p-8">
          <h3 className="text-xl font-bold text-white mb-4">
            🔌 API Gateway
          </h3>
          <p className="text-slate-300 mb-4">
            Access the NileLink API for integration and custom development
          </p>
          <a
            href="https://api.nilelink.app"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
          >
            Visit API Documentation
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-700 bg-slate-900/50 mt-16">
        <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <div className="text-center text-slate-400 text-sm">
            <p>© {new Date().getFullYear()} NileLink. All rights reserved.</p>
            <p className="mt-2">Production Environment</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Health check endpoint
export async function getServerSideProps() {
  return {
    props: {}
  };
}
