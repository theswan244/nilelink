import Link from 'next/link';
import { Button } from '@nilelink/ui';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-900">NileLink</h1>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="outline">Login</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 py-16 sm:py-24">
        <div className="text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">
            Early Access - NileLink POS System
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Experience the future of retail management with our cutting-edge Point of Sale system.
            Built for speed, security, and scalability.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/login">
              <Button variant="primary" size="lg">
                Launch POS App
              </Button>
            </Link>
            
            <Link href="/register">
              <Button variant="outline" size="lg">
                Create Account
              </Button>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {/* Available Features */}
          <div className="bg-white rounded-lg shadow-lg p-6 border-t-4 border-green-500">
            <div className="flex items-center mb-4">
              <span className="inline-block w-3 h-3 bg-green-500 rounded-full mr-3"></span>
              <h3 className="text-lg font-semibold text-gray-900">✅ POS System</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Complete point of sale functionality with offline support, cart management, and payment processing.
            </p>
            <ul className="text-sm text-gray-500 space-y-1">
              <li>• Multi-tenant architecture</li>
              <li>• Offline-first design</li>
              <li>• Real-time cart sync</li>
              <li>• Session management</li>
            </ul>
          </div>

           <div className="bg-white rounded-lg shadow-lg p-6 border-t-4 border-green-500">
            <div className="flex items-center mb-4">
              <span className="inline-block w-3 h-3 bg-green-500 rounded-full mr-3"></span>
              <h3 className="text-lg font-semibold text-gray-900">✅ User Authentication</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Secure JWT-based authentication with multi-tenant support and role-based access control.
            </p>
            <ul className="text-sm text-gray-500 space-y-1">
              <li>• JWT tokens</li>
              <li>• Multi-tenant ready</li>
              <li>• Role-based access</li>
              <li>• Secure sessions</li>
            </ul>
          </div>

          {/* Disabled Features - POS-Specific */}
          <div className="bg-gray-50 rounded-lg shadow-lg p-6 opacity-75 border-t-4 border-gray-400">
            <div className="flex items-center mb-4">
              <span className="inline-block w-3 h-3 bg-gray-400 rounded-full mr-3"></span>
              <h3 className="text-lg font-semibold text-gray-700">❌ Advanced Reporting</h3>
            </div>
            <p className="text-gray-500 mb-4">
              Comprehensive sales analytics and business intelligence dashboards.
            </p>
            <ul className="text-sm text-gray-400 space-y-1">
              <li>• Sales trends</li>
              <li>• Revenue analytics</li>
              <li>• Customer insights</li>
              <li>• Performance metrics</li>
            </ul>
          </div>

          <div className="bg-gray-50 rounded-lg shadow-lg p-6 opacity-75 border-t-4 border-gray-400">
            <div className="flex items-center mb-4">
              <span className="inline-block w-3 h-3 bg-gray-400 rounded-full mr-3"></span>
              <h3 className="text-lg font-semibold text-gray-700">❌ Inventory Management</h3>
            </div>
            <p className="text-gray-500 mb-4">
              Real-time stock tracking, automated reordering, and warehouse management.
            </p>
            <ul className="text-sm text-gray-400 space-y-1">
              <li>• Stock levels</li>
              <li>• Automated alerts</li>
              <li>• Supplier integration</li>
              <li>• Multi-location sync</li>
            </ul>
          </div>

          <div className="bg-gray-50 rounded-lg shadow-lg p-6 opacity-75 border-t-4 border-gray-400">
            <div className="flex items-center mb-4">
              <span className="inline-block w-3 h-3 bg-gray-400 rounded-full mr-3"></span>
              <h3 className="text-lg font-semibold text-gray-700">❌ Delivery</h3>
            </div>
            <p className="text-gray-500 mb-4">
              Order delivery management with real-time tracking and route optimization.
            </p>
            <ul className="text-sm text-gray-400 space-y-1">
              <li>• Order dispatch</li>
              <li>• Driver tracking</li>
              <li>• Route optimization</li>
              <li>• Delivery confirmations</li>
            </ul>
          </div>

          <div className="bg-gray-50 rounded-lg shadow-lg p-6 opacity-75 border-t-4 border-gray-400">
            <div className="flex items-center mb-4">
              <span className="inline-block w-3 h-3 bg-gray-400 rounded-full mr-3"></span>
              <h3 className="text-lg font-semibold text-gray-700">❌ Customer Portal</h3>
            </div>
            <p className="text-gray-500 mb-4">
              Customer-facing portal for order history and account management.
            </p>
            <ul className="text-sm text-gray-400 space-y-1">
              <li>• Order history</li>
              <li>• Account settings</li>
              <li>• Loyalty program</li>
              <li>• Support tickets</li>
            </ul>
          </div>

          <div className="bg-gray-50 rounded-lg shadow-lg p-6 opacity-75 border-t-4 border-gray-400">
            <div className="flex items-center mb-4">
              <span className="inline-block w-3 h-3 bg-gray-400 rounded-full mr-3"></span>
              <h3 className="text-lg font-semibold text-gray-700">❌ Owner Dashboard</h3>
            </div>
            <p className="text-gray-500 mb-4">
              Business owner portal with franchise management and analytics.
            </p>
            <ul className="text-sm text-gray-400 space-y-1">
              <li>• Franchise view</li>
              <li>• Revenue reports</li>
              <li>• Staff management</li>
              <li>• Business insights</li>
            </ul>
          </div>

          <div className="bg-gray-50 rounded-lg shadow-lg p-6 opacity-75 border-t-4 border-gray-400">
            <div className="flex items-center mb-4">
              <span className="inline-block w-3 h-3 bg-gray-400 rounded-full mr-3"></span>
              <h3 className="text-lg font-semibold text-gray-700">❌ Web3 Integration</h3>
            </div>
            <p className="text-gray-500 mb-4">
              Blockchain-based payments, wallet integration, and decentralized features.
            </p>
            <ul className="text-sm text-gray-400 space-y-1">
              <li>• Crypto payments</li>
              <li>• Wallet connect</li>
              <li>• NFT receipts</li>
              <li>• DeFi integrations</li>
            </ul>
          </div>

          <div className="bg-gray-50 rounded-lg shadow-lg p-6 opacity-75 border-t-4 border-gray-400">
            <div className="flex items-center mb-4">
              <span className="inline-block w-3 h-3 bg-gray-400 rounded-full mr-3"></span>
              <h3 className="text-lg font-semibold text-gray-700">❌ AI Engine</h3>
            </div>
            <p className="text-gray-500 mb-4">
              Advanced AI features for pricing, fraud detection, and analytics.
            </p>
            <ul className="text-sm text-gray-400 space-y-1">
              <li>• Dynamic pricing</li>
              <li>• Fraud detection</li>
              <li>• Demand forecasting</li>
              <li>• Chatbot assistant</li>
            </ul>
          </div>

          <div className="bg-gray-50 rounded-lg shadow-lg p-6 opacity-75 border-t-4 border-gray-400">
            <div className="flex items-center mb-4">
              <span className="inline-block w-3 h-3 bg-gray-400 rounded-full mr-3"></span>
              <h3 className="text-lg font-semibold text-gray-700">❌ Marketplace</h3>
            </div>
            <p className="text-gray-500 mb-4">
              Supplier marketplace for wholesale purchasing and vendor management.
            </p>
            <ul className="text-sm text-gray-400 space-y-1">
              <li>• Vendor catalogs</li>
              <li>• Bulk ordering</li>
              <li>• Price comparison</li>
              <li>• Supply chain</li>
            </ul>
          </div>
        </div>

        {/* System Status */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">System Status</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-4">Operational Systems</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                  <span className="font-medium text-gray-700">POS Application</span>
                  <span className="text-green-600 font-semibold">✓ Operational</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                  <span className="font-medium text-gray-700">User Authentication</span>
                  <span className="text-green-600 font-semibold">✓ Operational</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                  <span className="font-medium text-gray-700">Cart Management</span>
                  <span className="text-green-600 font-semibold">✓ Operational</span>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-4">Disabled Systems</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                  <span className="font-medium text-gray-700">Payment Processing</span>
                  <span className="text-red-600 font-semibold">✗ Disabled</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                  <span className="font-medium text-gray-700">Inventory Management</span>
                  <span className="text-red-600 font-semibold">✗ Disabled</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                  <span className="font-medium text-gray-700">Delivery System</span>
                  <span className="text-red-600 font-semibold">✗ Disabled</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                  <span className="font-medium text-gray-700">Customer Portal</span>
                  <span className="text-red-600 font-semibold">✗ Disabled</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-center text-blue-800">
              <strong>Early Access Notice:</strong> This is a limited functionality release focused on core POS operations. 
              Additional features will be rolled out progressively based on user feedback.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-20">
        <div className="max-w-7xl mx-auto px-4 py-8 text-center">
          <p className="text-gray-400">© 2024 NileLink. Early Access Program.</p>
          <p className="text-gray-500 text-sm mt-2">
            Professional POS System for Modern Retail
          </p>
        </div>
      </footer>
    </div>
  );
}