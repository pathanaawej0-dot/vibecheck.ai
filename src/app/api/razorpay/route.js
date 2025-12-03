import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';

export async function POST() {
  const instance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

  const options = {
    amount: 4900, // ₹49.00
    currency: "INR",
    receipt: "receipt_" + Date.now(),
  };

  try {
    const order = await instance.orders.create(options);
    return NextResponse.json(order);
  } catch (error) {
    console.error("Razorpay Error:", error);
    return NextResponse.json({ error: 'Order creation failed' }, { status: 500 });
  }
}
