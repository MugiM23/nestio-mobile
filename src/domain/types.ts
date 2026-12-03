/**
 * Core Nestio domain model. Money is always stored as integer **paise**
 * (₹1 = 100 paise) so splits never accumulate floating-point error.
 * Dates are ISO calendar dates: "YYYY-MM-DD". Months are "YYYY-MM".
 */

export type ISODate = string;
export type MonthKey = string;

export type Role = 'admin' | 'member';

export type MemberStatus =
  /** Approved by the admin, but hasn't set a PIN with their passcode yet. */
  | 'awaiting_activation'
  | 'active'
  /** Moved out. Still part of settlements for months they lived in. */
  | 'departed'
  | 'blocked';

export type Member = {
  id: string;
  name: string;
  /** 10-digit Indian mobile number, digits only. */
  mobile: string;
  role: Role;
  status: MemberStatus;
  joinedOn: ISODate;
  /** Last day of residency (inclusive). */
  leftOn?: ISODate;
  /** Profile photo URL, rendered with FastImage. */
  avatarUrl?: string;
  /** Mock only. The real API stores a hash and never returns it. */
  pin?: string;
};

export type ExpenseCategory =
  | 'rent'
  | 'maid'
  | 'groceries'
  | 'utilities'
  | 'lifestyle'
  | 'others';

/**
 * Mandatory costs are split across everyone who lived in the home that month,
 * regardless of move-in / move-out dates. Daily costs are split only among
 * the members resident on the day of the expense.
 */
export type ExpenseKind = 'mandatory' | 'daily';

export type Expense = {
  id: string;
  title: string;
  amountPaise: number;
  category: ExpenseCategory;
  date: ISODate;
  paidBy: string;
};

export type RegistrationRequest = {
  id: string;
  name: string;
  mobile: string;
  requestedOn: ISODate;
};

export type ActivationPasscode = {
  memberId: string;
  code: string;
  /** Epoch milliseconds. */
  expiresAt: number;
};

export type Transfer = {
  from: string;
  to: string;
  amountPaise: number;
};

export type SettlementRecord = {
  status: 'open' | 'finalised';
  /** Transfers marked as paid. Never counted as household expenses. */
  recorded: Transfer[];
};

export type AuditEntry = {
  id: string;
  at: number;
  actorId: string;
  action: string;
};
