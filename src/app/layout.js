import { Orbitron } from "next/font/google";
import Script from 'next/script';
import "./globals.css";

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
  display: "swap",
});

export const metadata = {
  title: "VibeCheck.ai - Viral AI Roast",
  description: "Get roasted by AI. Unlock advice. Go viral.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${orbitron.variable} antialiased bg-black text-[#00FF88] min-h-screen`}>
        {children}
        <Script
          id="razorpay-checkout-js"
          src="https://checkout.razorpay.com/v1/checkout.js"
        />
      </body>
    </html>
  );
}
