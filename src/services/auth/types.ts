/** The signed-in account. Roles are per household (see useMe). */
export type User = {
  id: string;
  name: string;
  /** 10-digit mobile number, digits only. */
  mobile: string;
};

/** What the server knows about a mobile number, deciding the next screen. */
export type MobileStatus =
  | 'active' // → enter PIN
  | 'awaiting_activation' // → enter admin's passcode, then set PIN
  | 'pending' // → registration request is waiting for the admin
  | 'inactive' // → departed / blocked, cannot sign in
  | 'unknown'; // → sign up: one-time code → set PIN → create a household

export type MobileLookup = { status: MobileStatus; name?: string };

export type LoginRequest = { mobile: string; pin: string };

export type ActivateRequest = {
  mobile: string;
  passcode: string;
  pin: string;
  /** Required when activating with a signup code (new household admin). */
  name?: string;
};

/** One-time code the server issues to an unregistered number. */
export type SignupCode = {
  /** 6 digits. Shown once on screen; acts as a temporary password. */
  passcode: string;
  /** Epoch milliseconds. */
  expiresAt: number;
};

export type LoginResponse = {
  accessToken: string;
  user: User;
};
