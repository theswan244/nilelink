import Link from 'next/link';
import { Button } from '@nilelink/ui';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-2xl mx-auto p-8 text-center">
        <h1 className="text-4xl font-bold mb-4">NileLink POS</h1>
        <p className="text-xl text-gray-600 mb-8">
          Early Access - Point of Sale System
        </p>
        
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4">Available Features</h2>
          <ul className="text-left space-y-2 mb-6">
            <li className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              User Authentication (Login/Register)
            </li>
            <li className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              Product Catalog
            </li>
            <li className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              Shopping Cart
            </li>
            <li className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              Checkout Process
            </li>
            <li className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              Offline Mode Support
            </li>
            <li className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              Session Management
            </li>
          </ul>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
          <h3 className="font-semibold mb-2">Early Access Notice</h3>
          <p className="text-sm text-gray-700">
            This is an early access preview. Some features are stubbed or disabled.
            Other apps (Delivery, Inventory, Supplier, Owner, Customer, Web3) are not available in this release.
          </p>
        </div>

        <Link href="/login">
          <Button size="lg" className="text-lg px-8 py-4">
            Launch POS System
          </Button>
        </Link>
      </div>
    </div>
  );
}