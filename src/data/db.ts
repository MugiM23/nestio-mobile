/**
 * In-memory mock database with a tiny subscribe API, read by React via
 * `useSyncExternalStore` (see hooks.ts). Every mutation goes through
 * `actions` so swapping in nestio-api later only touches this folder.
 *
 * Data belongs to households. Screens read `db.view()`: the active
 * household's slice, shaped like the old single-household state, so most
 * screens don't need to know households exist.
 *
 * State resets on app reload — fine for UI work, not for real data.
 */
import { todayISO } from '@/domain/dates';
import type {
  Account,
  AuditEntry,
  Expense,
  Household,
  Member,
  RegistrationRequest,
  SettlementRecord,
  Transfer,
} from '@/domain/types';
import { createSeed, type DbState } from './seed';

type Listener = () => void;

/** The active household's data. */
export type HouseholdView = {
  household: Household | null;
  householdName: string;
  budgetPaise: number;
  members: Member[];
  expenses: Expense[];
  requests: RegistrationRequest[];
  passcodes: DbState['passcodes'];
  /** month → record. */
  settlements: Record<string, SettlementRecord>;
  audit: AuditEntry[];
};

function scope(s: DbState): HouseholdView {
  const hid = s.activeHouseholdId;
  const household = s.households.find(h => h.id === hid) ?? null;
  const members = s.members.filter(m => m.householdId === hid);
  const memberIds = new Set(members.map(m => m.id));
  return {
    household,
    householdName: household?.name ?? '',
    budgetPaise: household?.budgetPaise ?? 0,
    members,
    expenses: s.expenses.filter(e => e.householdId === hid),
    requests: s.requests.filter(r => r.householdId === hid),
    passcodes: s.passcodes.filter(p => memberIds.has(p.memberId)),
    settlements: (hid && s.settlements[hid]) || {},
    audit: s.audit.filter(a => a.householdId === hid),
  };
}

let state: DbState = createSeed();
let view: HouseholdView = scope(state);
const listeners = new Set<Listener>();

const emit = () => listeners.forEach(l => l());

export const db = {
  /** Everything, across households. Used by the mock auth "server". */
  get: () => state,
  /** The active household's slice. Stable until the next change. */
  view: () => view,
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  /** Test helper. */
  reset(next: DbState = createSeed()) {
    state = next;
    view = scope(state);
    emit();
  },
};

function update(recipe: (draft: DbState) => DbState) {
  state = recipe(state);
  view = scope(state);
  emit();
}

const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;

export const PASSCODE_TTL_MS = 24 * 60 * 60 * 1000;

export const generatePasscode = () =>
  String(Math.floor(100000 + Math.random() * 900000));

/** "Green Park Apartments" → "GREE-4821". Unique across households. */
function generateInviteCode(name: string, taken: Household[]) {
  const prefix =
    name
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .slice(0, 4) || 'NEST';
  let code: string;
  do {
    code = `${prefix.padEnd(4, 'X')}-${Math.floor(
      1000 + Math.random() * 9000,
    )}`;
  } while (taken.some(h => h.inviteCode === code));
  return code;
}

const normaliseCode = (code: string) =>
  code.toUpperCase().replace(/[^A-Z0-9]/g, '');

export const findHouseholdByInviteCode = (code: string) =>
  state.households.find(
    h => normaliseCode(h.inviteCode) === normaliseCode(code),
  );

/** Active household id; writes that need one fail loudly without it. */
function activeId(s: DbState) {
  if (!s.activeHouseholdId) {
    throw new Error('No household selected.');
  }
  return s.activeHouseholdId;
}

const householdOfMember = (s: DbState, memberId: string) =>
  s.members.find(m => m.id === memberId)?.householdId ?? activeId(s);

const audit = (
  s: DbState,
  householdId: string,
  actorId: string,
  action: string,
): DbState => ({
  ...s,
  audit: [
    { id: uid('a'), householdId, at: Date.now(), actorId, action },
    ...s.audit,
  ],
});

const sameTransfer = (a: Transfer, b: Transfer) =>
  a.from === b.from && a.to === b.to && a.amountPaise === b.amountPaise;

const settlementOf = (s: DbState, householdId: string, month: string) =>
  s.settlements[householdId]?.[month] ?? {
    status: 'open' as const,
    recorded: [],
  };

const withSettlement = (
  s: DbState,
  householdId: string,
  month: string,
  record: SettlementRecord,
): DbState => ({
  ...s,
  settlements: {
    ...s.settlements,
    [householdId]: { ...s.settlements[householdId], [month]: record },
  },
});

export const actions = {
  /* ── Households ────────────────────────────────────────────────────── */

  setActiveHousehold(householdId: string | null) {
    if (state.activeHouseholdId !== householdId) {
      update(s => ({ ...s, activeHouseholdId: householdId }));
    }
  },

  /** The creator becomes the household's owner. */
  createHousehold(
    accountId: string,
    input: { name: string; photoUri?: string },
  ): Household {
    const account = state.accounts.find(a => a.id === accountId);
    if (!account) {
      throw new Error('Account not found.');
    }
    const household: Household = {
      id: uid('h'),
      name: input.name,
      photoUri: input.photoUri,
      inviteCode: generateInviteCode(input.name, state.households),
      budgetPaise: 0,
      ownerAccountId: accountId,
      createdOn: todayISO(),
    };
    const owner: Member = {
      id: uid('m'),
      householdId: household.id,
      accountId,
      name: account.name,
      mobile: account.mobile,
      role: 'owner',
      status: 'active',
      joinedOn: todayISO(),
    };
    update(s =>
      audit(
        {
          ...s,
          households: [...s.households, household],
          members: [...s.members, owner],
        },
        household.id,
        owner.id,
        `Created the household "${household.name}"`,
      ),
    );
    return household;
  },

  updateHousehold(
    householdId: string,
    input: { name: string; photoUri?: string },
    actorId: string,
  ) {
    update(s =>
      audit(
        {
          ...s,
          households: s.households.map(h =>
            h.id === householdId
              ? { ...h, name: input.name, photoUri: input.photoUri }
              : h,
          ),
        },
        householdId,
        actorId,
        'Updated the household name and photo',
      ),
    );
  },

  /**
   * A signed-in account asks to join another household by invite code.
   * Throws with a user-facing message when it can't.
   */
  requestToJoin(accountId: string, inviteCode: string): Household {
    const account = state.accounts.find(a => a.id === accountId);
    const household = findHouseholdByInviteCode(inviteCode);
    if (!account || !household) {
      throw new Error(
        'No household has that invite code. Check it with its administrator.',
      );
    }
    const membership = state.members.find(
      m => m.accountId === accountId && m.householdId === household.id,
    );
    if (membership) {
      throw new Error(
        membership.status === 'active'
          ? `You're already a member of ${household.name}.`
          : `You were a member of ${household.name}. Ask its administrator to make you active again.`,
      );
    }
    if (
      state.requests.some(
        r => r.householdId === household.id && r.mobile === account.mobile,
      )
    ) {
      throw new Error(`You've already asked to join ${household.name}.`);
    }
    actions.requestRegistration(
      household.id,
      account.name,
      account.mobile,
      accountId,
    );
    return household;
  },

  /** Owner appoints or removes a delegate admin. */
  setMemberRole(memberId: string, role: 'admin' | 'member', actorId: string) {
    update(s => {
      const m = s.members.find(x => x.id === memberId);
      if (!m || m.role === 'owner') {
        return s;
      }
      return audit(
        {
          ...s,
          members: s.members.map(x => (x.id === memberId ? { ...x, role } : x)),
        },
        m.householdId,
        actorId,
        role === 'admin'
          ? `Appointed ${m.name} as an admin`
          : `Removed ${m.name} as an admin`,
      );
    });
  },

  /* ── Expenses ──────────────────────────────────────────────────────── */

  addExpense(input: Omit<Expense, 'id' | 'householdId'>) {
    update(s => ({
      ...s,
      expenses: [
        ...s.expenses,
        { ...input, id: uid('e'), householdId: activeId(s) },
      ],
    }));
  },

  deleteExpense(id: string) {
    update(s => ({ ...s, expenses: s.expenses.filter(e => e.id !== id) }));
  },

  /* ── Registration & activation ─────────────────────────────────────── */

  /**
   * Ask to join a household. `accountId` is set when someone already
   * signed in asks to join another household.
   */
  requestRegistration(
    householdId: string,
    name: string,
    mobile: string,
    accountId?: string,
  ) {
    update(s => ({
      ...s,
      // Chose to join a household instead of creating an account.
      signupCodes: s.signupCodes.filter(c => c.mobile !== mobile),
      requests: [
        ...s.requests,
        {
          id: uid('req'),
          householdId,
          accountId,
          name,
          mobile,
          requestedOn: todayISO(),
        },
      ],
    }));
  },

  /**
   * Approve. Someone without a PIN yet becomes a member awaiting activation
   * with a fresh 6-digit passcode; an existing account (already has a PIN)
   * joins straight away.
   */
  approveRequest(requestId: string, actorId: string) {
    update(s => {
      const req = s.requests.find(r => r.id === requestId);
      if (!req) {
        return s;
      }
      let account = s.accounts.find(a => a.mobile === req.mobile);
      const accounts = account
        ? s.accounts
        : [
            ...s.accounts,
            (account = { id: uid('u'), name: req.name, mobile: req.mobile }),
          ];
      const hasPin = !!account.pin;
      const member: Member = {
        id: uid('m'),
        householdId: req.householdId,
        accountId: account.id,
        name: account.name,
        mobile: req.mobile,
        role: 'member',
        status: hasPin ? 'active' : 'awaiting_activation',
        joinedOn: todayISO(),
      };
      return audit(
        {
          ...s,
          accounts,
          requests: s.requests.filter(r => r.id !== requestId),
          members: [...s.members, member],
          passcodes: hasPin
            ? s.passcodes
            : [
                ...s.passcodes,
                {
                  memberId: member.id,
                  code: generatePasscode(),
                  expiresAt: Date.now() + PASSCODE_TTL_MS,
                },
              ],
        },
        req.householdId,
        actorId,
        hasPin
          ? `Approved ${req.name}`
          : `Approved ${req.name} and generated an activation passcode`,
      );
    });
  },

  rejectRequest(requestId: string, actorId: string) {
    update(s => {
      const req = s.requests.find(r => r.id === requestId);
      if (!req) {
        return s;
      }
      return audit(
        { ...s, requests: s.requests.filter(r => r.id !== requestId) },
        req.householdId,
        actorId,
        `Rejected registration from ${req.name}`,
      );
    });
  },

  regeneratePasscode(memberId: string, actorId: string) {
    update(s =>
      audit(
        {
          ...s,
          passcodes: [
            ...s.passcodes.filter(p => p.memberId !== memberId),
            {
              memberId,
              code: generatePasscode(),
              expiresAt: Date.now() + PASSCODE_TTL_MS,
            },
          ],
        },
        householdOfMember(s, memberId),
        actorId,
        'Regenerated an activation passcode',
      ),
    );
  },

  /** Revoking removes the passcode; the member stays awaiting activation. */
  revokePasscode(memberId: string, actorId: string) {
    update(s =>
      audit(
        { ...s, passcodes: s.passcodes.filter(p => p.memberId !== memberId) },
        householdOfMember(s, memberId),
        actorId,
        'Revoked an activation passcode',
      ),
    );
  },

  /**
   * Unregistered number signing up → fresh one-time code.
   * Replaces any earlier code for the same number.
   */
  issueSignupCode(mobile: string) {
    const entry = {
      mobile,
      code: generatePasscode(),
      expiresAt: Date.now() + PASSCODE_TTL_MS,
    };
    update(s => ({
      ...s,
      signupCodes: [...s.signupCodes.filter(c => c.mobile !== mobile), entry],
    }));
    return entry;
  },

  /**
   * Signup code used → a new account with no household yet. After signing
   * in they create one (and own it) or ask to join one.
   */
  createAccount(name: string, mobile: string, pin: string): Account {
    const account: Account = { id: uid('u'), name, mobile, pin };
    update(s => ({
      ...s,
      accounts: [...s.accounts, account],
      signupCodes: s.signupCodes.filter(c => c.mobile !== mobile),
    }));
    return account;
  },

  /** Member sets their PIN with a valid passcode → active, passcode gone. */
  activateMember(memberId: string, pin: string) {
    update(s => {
      const member = s.members.find(m => m.id === memberId);
      return {
        ...s,
        accounts: s.accounts.map(a =>
          a.id === member?.accountId ? { ...a, pin } : a,
        ),
        members: s.members.map(m =>
          m.id === memberId ? { ...m, status: 'active' } : m,
        ),
        passcodes: s.passcodes.filter(p => p.memberId !== memberId),
      };
    });
  },

  /* ── Settlement ────────────────────────────────────────────────────── */

  toggleTransferRecorded(month: string, transfer: Transfer, actorId: string) {
    update(s => {
      const hid = activeId(s);
      const rec = settlementOf(s, hid, month);
      const exists = rec.recorded.some(t => sameTransfer(t, transfer));
      return audit(
        withSettlement(s, hid, month, {
          ...rec,
          recorded: exists
            ? rec.recorded.filter(t => !sameTransfer(t, transfer))
            : [...rec.recorded, transfer],
        }),
        hid,
        actorId,
        `${
          exists ? 'Un-recorded' : 'Recorded'
        } a settlement transfer for ${month}`,
      );
    });
  },

  setSettlementStatus(
    month: string,
    status: 'open' | 'finalised',
    actorId: string,
  ) {
    update(s => {
      const hid = activeId(s);
      return audit(
        withSettlement(s, hid, month, {
          recorded: settlementOf(s, hid, month).recorded,
          status,
        }),
        hid,
        actorId,
        `${
          status === 'finalised' ? 'Finalised' : 'Reopened'
        } the ${month} settlement`,
      );
    });
  },

  /** Departed: last day of residency is `leftOn`. Active again clears it. */
  setMemberStatus(
    memberId: string,
    status: 'active' | 'departed' | 'blocked',
    actorId: string,
    leftOn?: string,
  ) {
    update(s => {
      const m = s.members.find(x => x.id === memberId);
      return audit(
        {
          ...s,
          members: s.members.map(x =>
            x.id === memberId
              ? {
                  ...x,
                  status,
                  leftOn:
                    status === 'departed'
                      ? leftOn ?? todayISO()
                      : status === 'active'
                      ? undefined
                      : x.leftOn,
                }
              : x,
          ),
        },
        householdOfMember(s, memberId),
        actorId,
        `Marked ${m?.name ?? 'a member'} as ${status}`,
      );
    });
  },

  setBudget(budgetPaise: number, actorId: string) {
    update(s => {
      const hid = activeId(s);
      return audit(
        {
          ...s,
          households: s.households.map(h =>
            h.id === hid ? { ...h, budgetPaise } : h,
          ),
        },
        hid,
        actorId,
        'Updated the monthly budget',
      );
    });
  },
};

export const isTransferRecorded = (
  v: Pick<HouseholdView, 'settlements'>,
  month: string,
  t: Transfer,
) => (v.settlements[month]?.recorded ?? []).some(r => sameTransfer(r, t));
