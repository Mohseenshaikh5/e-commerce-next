import { Control, FieldErrors } from 'react-hook-form';
import { CheckoutFormData } from '../schemas/checkoutSchema';

export type {
  ContactFormData,
  AddressFormData,
  CheckoutFormData,
} from '../schemas/checkoutSchema';

export interface ContactFormProps {
  control: Control<CheckoutFormData>;
  errors: FieldErrors<CheckoutFormData>;
}

export interface AddressFormProps {
  control: Control<CheckoutFormData>;
  errors: FieldErrors<CheckoutFormData>;
}

export interface PaymentMethodSelectorProps {
  control: Control<CheckoutFormData>;
}

