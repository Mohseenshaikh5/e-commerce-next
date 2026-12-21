export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  orders: number;
  totalSpent: number;
  location: string;
}

export interface AdminCustomersViewProps {
  className?: string;
}

