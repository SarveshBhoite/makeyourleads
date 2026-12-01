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
    id: 'plan_micro',
    name: 'Micro Pack',
    credits: 200,
    priceInr: 299,
    badge: '₹1.50 / Lead',
  },
  {
    id: 'plan_starter',
    name: 'Starter Pack',
    credits: 700,
    priceInr: 999,
    badge: '₹1.42 / Lead',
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
    name: 'Agency Scale',
    credits: 10000,
    priceInr: 7999,
    badge: '₹0.80 / Lead',
  },
];
