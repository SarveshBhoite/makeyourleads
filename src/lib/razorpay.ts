import Razorpay from 'razorpay';

export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

export interface CreditPlan {
  id: string;
  name: string;
  credits: number;
  priceInr: number; // in INR rupees
  badge?: string;
  popular?: boolean;
}

export const CREDIT_PLANS: CreditPlan[] = [
  {
    id: 'plan_starter',
    name: 'Starter Pack',
    credits: 500,
    priceInr: 999,
    badge: '₹2.00 / Lead',
  },
  {
    id: 'plan_growth',
    name: 'Growth Pack',
    credits: 2500,
    priceInr: 2999,
    badge: '₹1.20 / Lead',
    popular: true,
  },
  {
    id: 'plan_scale',
    name: 'Agency Pro',
    credits: 10000,
    priceInr: 7999,
    badge: '₹0.80 / Lead',
  },
];
