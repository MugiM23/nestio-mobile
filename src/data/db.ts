/**
 * In-memory mock database with a tiny subscribe API, read by React via
 * `useSyncExternalStore` (see hooks.ts). Every mutation goes through
 * `actions` so swapping in nestio-api later only touches this folder.
 *
 * State resets on app reload — fine for UI work, not for real data.
 */
import { todayISO } from '@/domain/dates';
import type { Expense, Member, Transfer } from '@/domain/types';
import { createSeed, type DbState } from './seed';

type Listener = () => void;

let state: DbState = createSeed();
const listeners = new Set<Listener>();

export const db = {
  get: () => state,
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  /** Test helper. */
  reset(next: DbState = createSeed()) {
    state = next;
    listeners.forEach(l => l());
  },
};

function update(recipe: (draft: DbState) => DbState) {
  state = recipe(state);
  listeners.forEach(l => l());
}

const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;

export const PASSCODE_TTL_MS = 24 * 60 * 60 * 1000;

export const generatePasscode = () =>
  String(Math.floor(100000 + Math.random() * 900000));

const audit = (s: DbState, actorId: string, action: string): DbState => ({
  ...s,
  audit: [{ id: uid('a'), at: Date.now(), actorId, action }, ...s.audit],
});

const sameTransfer = (a: Transfer, b: Transfer) =>
  a.from === b.from && a.to === b.to && a.amountPaise === b.amountPaise;

export const actions = {
  addExpense(input: Omit<Expense, 'id'>) {
    update(s => ({
      ...s,
      expenses: [...s.expenses, { ...input, id: uid('e') }],
    }));
  },

  deleteExpense(id: string) {
    update(s => ({ ...s, expenses: s.expenses.filter(e => e.id !== id) }));
  },

  /* ── Registration & activation ─────────────────────────────────────── */

  requestRegistration(name: string, mobile: string) {
    update(s => ({
      ...s,
      requests: [
        ...s.requests,
        { id: uid('req'), name, mobile, requestedOn: todayISO() },
      ],
    }));
  },

  /** Approve → member awaiting activation + fresh 6-digit passcode. */
  approveRequest(requestId: string, actorId: string) {
    update(s => {
      const req = s.requests.find(r => r.id === requestId);
      if (!req) {
        return s;
      }
      const member: Member = {
        id: uid('m'),
        name: req.name,
        mobile: req.mobile,
        role: 'member',
        status: 'awaiting_activation',
        joinedOn: todayISO(),
      };
      return audit(
        {
          ...s,
          requests: s.requests.filter(r => r.id !== requestId),
          members: [...s.members, member],
          passcodes: [
            ...s.passcodes,
            {
              memberId: member.id,
              code: generatePasscode(),
              expiresAt: Date.now() + PASSCODE_TTL_MS,
            },
          ],
        },
        actorId,
        `Approved ${req.name} and generated an activation passcode`,
      );
    });
  },

  rejectRequest(requestId: string, actorId: string) {
    update(s => {
      const req = s.requests.find(r => r.id === requestId);
      return audit(
        { ...s, requests: s.requests.filter(r => r.id !== requestId) },
        actorId,
        `Rejected registration from ${req?.name ?? 'unknown'}`,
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
        actorId,
        'Revoked an activation passcode',
      ),
    );
  },

  /** Member sets their PIN with a valid passcode → active, passcode gone. */
  activateMember(memberId: string, pin: string) {
    update(s => ({
      ...s,
      members: s.members.map(m =>
        m.id === memberId ? { ...m, pin, status: 'active' } : m,
      ),
      passcodes: s.passcodes.filter(p => p.memberId !== memberId),
    }));
  },

  /* ── Settlement ────────────────────────────────────────────────────── */

  toggleTransferRecorded(month: string, transfer: Transfer, actorId: string) {
    update(s => {
      const rec = s.settlements[month] ?? { status: 'open', recorded: [] };
      const exists = rec.recorded.some(t => sameTransfer(t, transfer));
      return audit(
        {
          ...s,
          settlements: {
            ...s.settlements,
            [month]: {
              ...rec,
              recorded: exists
                ? rec.recorded.filter(t => !sameTransfer(t, transfer))
                : [...rec.recorded, transfer],
            },
          },
        },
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
    update(s =>
      audit(
        {
          ...s,
          settlements: {
            ...s.settlements,
            [month]: {
              recorded: s.settlements[month]?.recorded ?? [],
              status,
            },
          },
        },
        actorId,
        `${
          status === 'finalised' ? 'Finalised' : 'Reopened'
        } the ${month} settlement`,
      ),
    );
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
        actorId,
        `Marked ${m?.name ?? 'a member'} as ${status}`,
      );
    });
  },

  setBudget(budgetPaise: number, actorId: string) {
    update(s =>
      audit({ ...s, budgetPaise }, actorId, 'Updated the monthly budget'),
    );
  },
};

export const isTransferRecorded = (s: DbState, month: string, t: Transfer) =>
  (s.settlements[month]?.recorded ?? []).some(r => sameTransfer(r, t));
