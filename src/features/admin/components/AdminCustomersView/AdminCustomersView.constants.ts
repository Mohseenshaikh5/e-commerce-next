import { CustomerRecord } from './AdminCustomersView.types';

export const MOCK_CUSTOMERS: CustomerRecord[] = [
  { id: 'c-1', name: 'Aisha Kapoor', email: 'aisha.kapoor@example.com', phone: '+91 98765 43210', orders: 4, totalSpent: 4240, location: 'New Delhi' },
  { id: 'c-2', name: 'Rohan Mehra', email: 'rohan.m@example.com', phone: '+91 98234 56789', orders: 2, totalSpent: 1848, location: 'Mumbai' },
  { id: 'c-3', name: 'Priya Sharma', email: 'priya.s@example.com', phone: '+91 97123 45678', orders: 3, totalSpent: 3690, location: 'Bengaluru' },
  { id: 'c-4', name: 'Neha Patel', email: 'neha.p@example.com', phone: '+91 96123 45678', orders: 1, totalSpent: 399, location: 'Chennai' },
  { id: 'c-5', name: 'Imran Sheikh', email: 'imran.s@example.com', phone: '+91 95123 45678', orders: 2, totalSpent: 1796, location: 'Hyderabad' },
];
