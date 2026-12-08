/**
 * Core Nestio domain model. Money is always stored as integer **paise**
 * (₹1 = 100 paise) so splits never accumulate floating-point error.
 * Dates are ISO calendar dates: "YYYY-MM-DD". Months are "YYYY-MM".
 */

export type ISODate = string;
export type MonthKey = string;

/**
 * Role inside one household. The owner created it and has full control;
 * admins are delegates the owner appointed, limited to adding/removing
 * members and handing out activation passcodes.
 */
export type Role = 'owner' | 'admin' | 'member';

/** A person who can sign in. One account can belong to many households. */
export type Account = {
  id: string;
  name: string;
  /** 10-digit Indian mobile number, digits only. */
  mobile: string;
  /** Mock only. The real API stores a hash and never returns it. */
  pin?: string;
};

/** A home (residential area / flat) whose expenses are shared. */
export type Household = {
  id: string;
  name: string;
  /** Local file URI or remote URL of the household photo. */
  photoUri?: string;
  /** Shared by admins so people can ask to join, e.g. "HOME-4821". */
  inviteCode: string;
  budgetPaise: number;
  /** Account id of the owner. */
  ownerAccountId: string;
  createdOn: ISODate;
};

export type MemberStatus =
  /** Approved by the admin, but hasn't set a PIN with their passcode yet. */
  | 'awaiting_activation'
  | 'active'
  /** Moved out. Still part of settlements for months they lived in. */
  | 'departed'
  | 'blocked';

/** An account's membership of one household. */
export type Member = {
  id: string;
  householdId: string;
  accountId: string;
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
  householdId: string;
  title: string;
  amountPaise: number;
  category: ExpenseCategory;
  date: ISODate;
  paidBy: string;
};

export type RegistrationRequest = {
  id: string;
  householdId: string;
  /** Set when a signed-in account asked to join another household. */
  accountId?: string;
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

/**
 * One-time code issued to an unregistered number that is creating a new
 * household. Used once to set a PIN; the number then becomes its admin.
 */
export type SignupCode = {
  mobile: string;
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
  householdId: string;
  at: number;
  actorId: string;
  action: string;
};
