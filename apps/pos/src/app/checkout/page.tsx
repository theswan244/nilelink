'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card, Modal } from '@nilelink/ui';
import { cartStore, type CartItem } from '@/store/cart.store';
import { api } from '@/services/api';

export default function CheckoutPage() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    cartStore.loadFromLocal();
    const unsubscribe = cartStore.subscribe(() => {
      setCartItems(cartStore.getItems());
    });
    setCartItems(cartStore.getItems());
    
    // Get or create session
    const storedSessionId = localStorage.getItem('pos_session_id');
    if (storedSessionId) {
      setSessionId(storedSessionId);
    } else {
      // In production, create session via API
      const newSessionId = `session-${Date.now()}`;
      localStorage.setItem('pos_session_id', newSessionId);
      setSessionId(newSessionId);
    }

    return unsubscribe;
  }, []);

  const subtotal = cartStore.getSubtotal();
  const tax = subtotal * 0.1; // 10% tax
  const total = subtotal + tax;

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;
    
    setIsProcessing(true);
    try {
      // Create order
      const order = await api.createOrder({
        sessionId: sessionId || 'default',
        branchId: 'default-branch', // Should come from user context
        deviceId: 'pos-device-1',
        orderType: 'dine_in',
        items: cartItems.map((item) => ({
          productId: item.productId,
          name: item.name,
          quantity: item.quantity,
          unitPrice: item.price,
          discount: 0,
          tax: item.price * 0.1,
          total: item.price * item.quantity,
          modifiers: item.modifiers,
          notes: item.notes,
        })),
        subtotal,
        tax,
        discount: 0,
        total,
        payments: [],
      });

      // Process payment
      await api.processPayment({
        orderId: order.id,
        method: paymentMethod,
        amount: total,
      });

      // Clear cart
      cartStore.clear();
      
      // Show success and redirect
      alert('Order completed successfully!');
      router.push('/pos');
    } catch (error) {
      alert(`Checkout failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsProcessing(false);
      setShowPaymentModal(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <Card title="Cart">
              {cartItems.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Cart is empty</p>
              ) : (
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div key={item.productId} className="flex justify-between items-center border-b pb-4">
                      <div className="flex-1">
                        <h4 className="font-medium">{item.name}</h4>
                        <p className="text-sm text-gray-500">
                          ${item.price.toFixed(2)} × {item.quantity}
                        </p>
                        {item.modifiers && item.modifiers.length > 0 && (
                          <p className="text-xs text-gray-400 mt-1">
                            + {item.modifiers.map((m) => m.name).join(', ')}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">
                          ${(item.price * item.quantity).toFixed(2)}
                        </p>
                        <button
                          onClick={() => cartStore.removeItem(item.productId)}
                          className="text-red-600 text-sm mt-1"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Checkout Summary */}
          <div>
            <Card title="Order Summary">
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax (10%):</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>Total:</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="wallet">Wallet</option>
                </select>
              </div>

              <Button
                fullWidth
                onClick={() => setShowPaymentModal(true)}
                disabled={cartItems.length === 0 || isProcessing}
                isLoading={isProcessing}
              >
                Complete Order
              </Button>
            </Card>
          </div>
        </div>
      </div>

      {/* Payment Confirmation Modal */}
      <Modal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        title="Confirm Payment"
      >
        <div className="space-y-4">
          <p className="text-lg font-semibold">Total: ${total.toFixed(2)}</p>
          <p className="text-gray-600">Payment Method: {paymentMethod}</p>
          <div className="flex gap-4">
            <Button
              variant="outline"
              onClick={() => setShowPaymentModal(false)}
              fullWidth
            >
              Cancel
            </Button>
            <Button onClick={handleCheckout} fullWidth>
              Confirm Payment
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

