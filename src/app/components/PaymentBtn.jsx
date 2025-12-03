'use client';
import { useState } from 'react';

export default function PaymentBtn({ scanId, onSuccess }) {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    setLoading(true);
    try {
      // 1. Create Order
      const res = await fetch('/api/razorpay', { method: 'POST' });
      const order = await res.json();

      if (!order.id) throw new Error('Order creation failed');

      // 2. Open Razorpay
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "VibeCheck AI",
        description: "Unlock Roast Advice",
        order_id: order.id,
        handler: async function (response) {
            // 3. Verify Payment
            const verifyRes = await fetch('/api/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_signature: response.razorpay_signature,
                    scanId
                })
            });

            if (verifyRes.ok) {
                onSuccess();
            } else {
                alert('Payment verification failed');
            }
        },
        theme: {
            color: "#00FF88"
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
        console.error("Payment error", error);
        alert("Payment failed to initialize");
    } finally {
        setLoading(false);
    }
  };

  return (
    <button
      onClick={handlePayment}
      disabled={loading}
      className="w-full py-2 bg-[#FF00FF] hover:bg-[#FF00FF]/80 text-white font-bold rounded shadow-[0_0_15px_#FF00FF] transition-all disabled:opacity-50"
    >
      {loading ? 'PROCESSING...' : 'UNLOCK (₹49)'}
    </button>
  );
}
