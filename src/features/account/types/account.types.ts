import { SxProps, Theme } from '@mui/material';
import { User } from '@/types/user';

export type UserSavedAddress = NonNullable<User['savedAddresses']>[number];

export interface ProfileSectionProps {
  user: User | null;
  isAdmin: boolean;
  onToggleAdminRole: () => void;
  sx?: SxProps<Theme>;
}

export interface AddressBookProps {
  address?: UserSavedAddress;
  sx?: SxProps<Theme>;
}

export interface AccountViewProps {
  sx?: SxProps<Theme>;
}
