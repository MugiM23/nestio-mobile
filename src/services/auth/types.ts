import type { Role } from '@/domain/types';

export type User = {
  id: string;
  name: string;
  /** 10-digit mobile number, digits only. */
  mobile: string;
  role: Role;
};

/** What the server knows about a mobile number, deciding the next screen. */
export type MobileStatus =
  | 'active' // → enter PIN
  | 'awaiting_activation' // → enter admin's passcode, then set PIN
  | 'pending' // → registration request is waiting for the admin
  | 'inactive' // → departed / blocked, cannot sign in
  | 'unknown'; // → send a registration request

export type MobileLookup = { status: MobileStatus; name?: string };

export type LoginRequest = { mobile: string; pin: string };

export type ActivateRequest = { mobile: string; passcode: string; pin: string };

export type LoginResponse = {
  accessToken: string;
  user: User;
};
