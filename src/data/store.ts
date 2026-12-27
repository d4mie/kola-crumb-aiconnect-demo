export const STORE = {
  name: 'Kola & Crumb',
  neighbourhood: 'Ikoyi',
  city: 'Lagos',
  address: '14 Glover Road, Ikoyi, Lagos',
  phone: '+234 801 440 2281',
  email: 'hello@kolaandcrumb.example',
  pickupNote: 'Pickup is at the Glover Road counter. Please give the name on the order.',
} as const;

export interface DayHours {
  day: string;
  open: string;
  close: string;
}

export const HOURS: DayHours[] = [
  { day: 'Monday', open: '07:00', close: '19:00' },
  { day: 'Tuesday', open: '07:00', close: '19:00' },
  { day: 'Wednesday', open: '07:00', close: '19:00' },
  { day: 'Thursday', open: '07:00', close: '19:00' },
  { day: 'Friday', open: '07:00', close: '19:00' },
  { day: 'Saturday', open: '08:00', close: '20:00' },
  { day: 'Sunday', open: '09:00', close: '17:00' },
];

export interface DeliveryZone {
  id: string;
  name: string;
  feeNaira: number;
  freeOverNaira: number | null;
  etaMinutes: string;
}

export const DELIVERY_ZONES: DeliveryZone[] = [
  { id: 'ikoyi', name: 'Ikoyi', feeNaira: 1500, freeOverNaira: 15000, etaMinutes: '25–40' },
  { id: 'banana-island', name: 'Banana Island', feeNaira: 1800, freeOverNaira: 18000, etaMinutes: '30–45' },
  { id: 'victoria-island', name: 'Victoria Island', feeNaira: 2000, freeOverNaira: null, etaMinutes: '35–50' },
  { id: 'oniru', name: 'Oniru', feeNaira: 2200, freeOverNaira: null, etaMinutes: '40–55' },
  { id: 'lekki-phase-1', name: 'Lekki Phase 1', feeNaira: 2500, freeOverNaira: null, etaMinutes: '45–60' },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ: FaqItem[] = [
  {
    id: 'hours',
    question: 'When are you open?',
    answer:
      'We open at 7:00 on weekdays and close at 19:00. Saturday is 8:00 to 20:00, and Sunday is 9:00 to 17:00.',
  },
  {
    id: 'delivery',
    question: 'Where do you deliver?',
    answer:
      'We deliver to Ikoyi, Banana Island, Victoria Island, Oniru, and Lekki Phase 1. Ikoyi orders of ₦15,000 or more travel free.',
  },
  {
    id: 'dairy',
    question: 'Do you have dairy-free milk?',
    answer:
      'Yes. Oat milk is the house alternative. Ask for it on any coffee that usually takes dairy, including the Lagos Mocha.',
  },
  {
    id: 'allergens',
    question: 'How do you handle nuts and gluten?',
    answer:
      'The almond cookie is flourless and contains nuts. Pastry is baked in a kitchen that also handles wheat, so we cannot promise a gluten-free kitchen.',
  },
  {
    id: 'ai',
    question: 'How does the AI counter work?',
    answer:
      'The counter chat and the search bar that answers run on your own AI account. Connect AI Wallet, or sign in with OpenRouter if you do not have the wallet yet. The shop never holds your provider key, and answers are billed to your account.',
  },
  {
    id: 'orders',
    question: 'Can I pay on this site?',
    answer:
      'This counter takes a cart for pickup or delivery planning. Payment is settled at the shop or with the rider. Nothing is charged from this page.',
  },
];
