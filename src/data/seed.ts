/**
 * Mock household used until nestio-api exists.
 *
 * October 2026 reproduces the design's mid-month departure: Vikram leaves on
 * 15 Oct. Rent ₹15,000 + maid ₹3,000 are split 5 ways; daily spend is ₹4,000
 * in the first half (5 ways) and ₹6,000 in the second (4 ways).
 * November 2026 reproduces the dashboard: ₹11,112 spent by 5 roommates.
 *
 * Dev logins: every active member's PIN is 1234. Surya (98123 45621) is
 * awaiting activation with passcode 842916.
 */
import { rupeesToPaise as r } from '@/domain/money';
import type {
  ActivationPasscode,
  AuditEntry,
  Expense,
  ExpenseCategory,
  Member,
  RegistrationRequest,
  SettlementRecord,
} from '@/domain/types';

export type DbState = {
  householdName: string;
  budgetPaise: number;
  members: Member[];
  expenses: Expense[];
  requests: RegistrationRequest[];
  passcodes: ActivationPasscode[];
  settlements: Record<string, SettlementRecord>;
  audit: AuditEntry[];
};

export const DEV_PIN = '1234';

const members: Member[] = [
  {
    id: 'mugesh',
    name: 'Mugesh',
    mobile: '9876543210',
    role: 'admin',
    status: 'active',
    joinedOn: '2026-01-01',
    pin: DEV_PIN,
  },
  {
    id: 'karthi',
    name: 'Karthi',
    mobile: '9840011111',
    role: 'member',
    status: 'active',
    joinedOn: '2026-01-01',
    pin: DEV_PIN,
  },
  {
    id: 'murali',
    name: 'Murali',
    mobile: '9840022222',
    role: 'member',
    status: 'active',
    joinedOn: '2026-03-01',
    pin: DEV_PIN,
  },
  {
    id: 'riswan',
    name: 'Riswan',
    mobile: '9840033333',
    role: 'member',
    status: 'active',
    joinedOn: '2026-05-01',
    pin: DEV_PIN,
  },
  {
    id: 'vikram',
    name: 'Vikram',
    mobile: '9840055555',
    role: 'member',
    status: 'departed',
    joinedOn: '2026-02-01',
    leftOn: '2026-10-15',
    pin: DEV_PIN,
  },
  {
    id: 'chakri',
    name: 'Chakri',
    mobile: '9840044444',
    role: 'member',
    status: 'active',
    joinedOn: '2026-11-01',
    pin: DEV_PIN,
  },
  {
    id: 'surya',
    name: 'Surya',
    mobile: '9812345621',
    role: 'member',
    status: 'awaiting_activation',
    joinedOn: '2026-12-01',
  },
];

let n = 0;
const ex = (
  title: string,
  rupees: number,
  category: ExpenseCategory,
  date: string,
  paidBy: string,
): Expense => ({
  id: `e${++n}`,
  title,
  amountPaise: r(rupees),
  category,
  date,
  paidBy,
});

const expenses: Expense[] = [
  // ── October: ₹28,000 ──
  ex('House rent (part)', 10000, 'rent', '2026-10-01', 'mugesh'),
  ex('House rent (part)', 5000, 'rent', '2026-10-01', 'karthi'),
  ex('Maid salary', 3000, 'maid', '2026-10-05', 'karthi'),
  ex('Monthly groceries', 1200, 'groceries', '2026-10-03', 'vikram'),
  ex('Electricity bill', 1000, 'utilities', '2026-10-08', 'mugesh'),
  ex('Vegetables & fruits', 1800, 'groceries', '2026-10-12', 'karthi'),
  ex('Wi-Fi', 1500, 'utilities', '2026-10-18', 'mugesh'),
  ex('Weekend dinner', 1000, 'lifestyle', '2026-10-20', 'karthi'),
  ex('Gas cylinder', 2000, 'others', '2026-10-24', 'murali'),
  ex('Diwali sweets', 1500, 'lifestyle', '2026-10-30', 'riswan'),

  // ── November: ₹11,112 ──
  ex('Milk (monthly)', 400, 'groceries', '2026-11-01', 'murali'),
  ex('Big basket order', 1211, 'groceries', '2026-11-02', 'mugesh'),
  ex('Monthly groceries', 2400, 'groceries', '2026-11-05', 'karthi'),
  ex('Electricity bill', 1450, 'utilities', '2026-11-10', 'mugesh'),
  ex('Gas cylinder', 1103, 'others', '2026-11-12', 'karthi'),
  ex('Movie night', 500, 'lifestyle', '2026-11-15', 'mugesh'),
  ex('Snacks', 257, 'lifestyle', '2026-11-16', 'riswan'),
  ex('Vegetables', 230, 'groceries', '2026-11-18', 'murali'),
  ex('Pizza', 600, 'lifestyle', '2026-11-20', 'karthi'),
  ex('Wi-Fi', 2035, 'utilities', '2026-11-24', 'mugesh'),
  ex('Market', 375, 'groceries', '2026-11-25', 'mugesh'),
  ex('Onion and Tomato', 96, 'groceries', '2026-11-26', 'chakri'),
  ex('Flour and Masala', 75, 'groceries', '2026-11-27', 'riswan'),
  ex('Chicken', 380, 'groceries', '2026-11-28', 'karthi'),
];

export function createSeed(now = Date.now()): DbState {
  return {
    householdName: 'Our Home',
    budgetPaise: r(15000),
    members: members.map(m => ({ ...m })),
    expenses: expenses.map(e => ({ ...e })),
    requests: [
      {
        id: 'req-arjun',
        name: 'Arjun Verma',
        mobile: '9840122410',
        requestedOn: '2026-12-02',
      },
      {
        id: 'req-kiran',
        name: 'Kiran Rao',
        mobile: '9789011204',
        requestedOn: '2026-12-01',
      },
    ],
    passcodes: [
      {
        memberId: 'surya',
        code: '842916',
        expiresAt: now + (23 * 60 + 45) * 60_000,
      },
    ],
    settlements: {
      '2026-09': { status: 'finalised', recorded: [] },
    },
    audit: [],
  };
}
