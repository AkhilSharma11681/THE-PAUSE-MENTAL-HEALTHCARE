import { test, expect } from '@playwright/test';
import { canTransition } from '../../src/modules/clinicians/transition';
import type { ClinicianType, VerificationStatus } from '@prisma/client';
import type { ClinicianAction } from '../../src/modules/clinicians/transition';

const TYPES: ClinicianType[] = [
  'COUNSELOR',
  'PSYCHOLOGIST',
  'CHILD_PSYCHOLOGIST',
  'PSYCHIATRIST',
];
const STATUSES: VerificationStatus[] = [
  'PENDING',
  'VERIFIED',
  'REJECTED',
  'SUSPENDED',
];
const ACTIONS: ClinicianAction[] = ['VERIFY', 'SUSPEND', 'REJECT', 'REACTIVATE'];

test.describe('Pure unit verification for canTransition (no database)', () => {
  for (const type of TYPES) {
    for (const status of STATUSES) {
      for (const action of ACTIONS) {
        test(`${type} in ${status} -> ${action}`, () => {
          const profileWithValidReg = {
            type,
            verificationStatus: status,
            rciNumber: 'RCI-12345',
            registrationBody: 'NMC',
            registrationNumber: 'MED-67890',
          };

          const allowed = canTransition(profileWithValidReg, action);

          if (action === 'VERIFY') {
            expect(allowed).toBe(status === 'PENDING');
          } else if (action === 'SUSPEND') {
            expect(allowed).toBe(status === 'VERIFIED');
          } else if (action === 'REJECT') {
            expect(allowed).toBe(status === 'PENDING');
          } else if (action === 'REACTIVATE') {
            expect(allowed).toBe(status === 'SUSPENDED' || status === 'REJECTED');
          }
        });
      }
    }
  }

  test('COUNSELOR registration requirements for VERIFY', () => {
    expect(
      canTransition({ type: 'COUNSELOR', verificationStatus: 'PENDING' }, 'VERIFY')
    ).toBe(true);
    expect(
      canTransition(
        { type: 'COUNSELOR', verificationStatus: 'PENDING', rciNumber: null },
        'VERIFY'
      )
    ).toBe(true);
  });

  test('PSYCHOLOGIST registration requirements for VERIFY', () => {
    expect(
      canTransition(
        { type: 'PSYCHOLOGIST', verificationStatus: 'PENDING', rciNumber: 'A123' },
        'VERIFY'
      )
    ).toBe(true);
    expect(
      canTransition(
        { type: 'PSYCHOLOGIST', verificationStatus: 'PENDING', rciNumber: null },
        'VERIFY'
      )
    ).toBe(false);
    expect(
      canTransition(
        { type: 'PSYCHOLOGIST', verificationStatus: 'PENDING', rciNumber: '' },
        'VERIFY'
      )
    ).toBe(false);
    expect(
      canTransition(
        { type: 'PSYCHOLOGIST', verificationStatus: 'PENDING', rciNumber: '   ' },
        'VERIFY'
      )
    ).toBe(false);
  });

  test('CHILD_PSYCHOLOGIST registration requirements for VERIFY', () => {
    expect(
      canTransition(
        {
          type: 'CHILD_PSYCHOLOGIST',
          verificationStatus: 'PENDING',
          rciNumber: 'CP-999',
        },
        'VERIFY'
      )
    ).toBe(true);
    expect(
      canTransition(
        {
          type: 'CHILD_PSYCHOLOGIST',
          verificationStatus: 'PENDING',
          rciNumber: null,
        },
        'VERIFY'
      )
    ).toBe(false);
    expect(
      canTransition(
        {
          type: 'CHILD_PSYCHOLOGIST',
          verificationStatus: 'PENDING',
          rciNumber: '',
        },
        'VERIFY'
      )
    ).toBe(false);
    expect(
      canTransition(
        {
          type: 'CHILD_PSYCHOLOGIST',
          verificationStatus: 'PENDING',
          rciNumber: '  ',
        },
        'VERIFY'
      )
    ).toBe(false);
  });

  test('PSYCHIATRIST registration requirements for VERIFY', () => {
    expect(
      canTransition(
        {
          type: 'PSYCHIATRIST',
          verificationStatus: 'PENDING',
          registrationBody: 'Delhi Medical Council',
          registrationNumber: 'DMC-4455',
        },
        'VERIFY'
      )
    ).toBe(true);
    expect(
      canTransition(
        {
          type: 'PSYCHIATRIST',
          verificationStatus: 'PENDING',
          registrationBody: 'NMC',
          registrationNumber: null,
        },
        'VERIFY'
      )
    ).toBe(false);
    expect(
      canTransition(
        {
          type: 'PSYCHIATRIST',
          verificationStatus: 'PENDING',
          registrationBody: null,
          registrationNumber: '12345',
        },
        'VERIFY'
      )
    ).toBe(false);
    expect(
      canTransition(
        {
          type: 'PSYCHIATRIST',
          verificationStatus: 'PENDING',
          registrationBody: '   ',
          registrationNumber: '12345',
        },
        'VERIFY'
      )
    ).toBe(false);
    expect(
      canTransition(
        {
          type: 'PSYCHIATRIST',
          verificationStatus: 'PENDING',
          registrationBody: 'NMC',
          registrationNumber: '   ',
        },
        'VERIFY'
      )
    ).toBe(false);
  });
});
