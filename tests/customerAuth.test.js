import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizePhonePH,
  validatePasswordStrength,
  signUpCustomer,
  signInCustomer,
  verifyCustomerEmail,
  resendVerificationEmail,
  getCustomerSession,
  signOutCustomer,
  canCustomerPlaceOrder
} from '../src/services/customerAuth.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k)
  };
}

test('Philippine mobile number validation normalizes 09 and +639 formats', () => {
  assert.equal(normalizePhonePH('09171234567'), '09171234567');
  assert.equal(normalizePhonePH('+639171234567'), '09171234567');
  assert.equal(normalizePhonePH('0917-123-4567'), '09171234567');
  assert.equal(normalizePhonePH('+63 917 123 4567'), '09171234567');
  assert.equal(normalizePhonePH('12345'), null);
  assert.equal(normalizePhonePH('08171234567'), null);
});

test('password strength validation enforces 8+ chars, letter, and number', () => {
  assert.equal(validatePasswordStrength('short1').valid, false);
  assert.equal(validatePasswordStrength('allletters').valid, false);
  assert.equal(validatePasswordStrength('12345678').valid, false);
  assert.equal(validatePasswordStrength('AquaBest2026').valid, true);
});

test('customer signup enforces mandatory email verification before ordering, supports resend, and persists login', async () => {
  const storage = createMemoryStorage();

  const signupRes = await signUpCustomer(
    {
      fullName: 'Carlo Mendoza',
      phone: '+639175551234',
      email: 'carlo.test@aquabest.ph',
      password: 'WaterPass2026',
      confirmPassword: 'WaterPass2026',
      gallonLabel: 'Blk 4 Lot 12 Milan',
      address: { street: 'Blk 4 Lot 12 Milan Residenze', barangay: 'Fairview', city: 'Quezon City' }
    },
    { storage, forceLocal: true }
  );

  assert.equal(signupRes.requiresVerification, true);
  assert.equal(signupRes.customer.phone, '09175551234');
  assert.equal(signupRes.customer.gallonLabel, 'Blk 4 Lot 12 Milan');
  assert.equal(signupRes.customer.emailVerified, false);
  assert.equal(canCustomerPlaceOrder(signupRes.customer), false);
  assert.match(signupRes.localVerificationCode, /^\d{6}$/);

  // Wrong code must fail
  await assert.rejects(
    verifyCustomerEmail({ email: 'carlo.test@aquabest.ph', code: '000000' }, { storage, forceLocal: true }),
    /Verification code does not match/
  );

  // Resend issues a fresh code
  const resent = await resendVerificationEmail('carlo.test@aquabest.ph', { storage, forceLocal: true });
  assert.equal(resent.sent, true);
  assert.match(resent.localVerificationCode, /^\d{6}$/);

  // Verify with fresh code unlocks ordering
  const verified = await verifyCustomerEmail(
    { email: 'carlo.test@aquabest.ph', code: resent.localVerificationCode },
    { storage, forceLocal: true }
  );
  assert.equal(verified.customer.emailVerified, true);
  assert.equal(canCustomerPlaceOrder(verified.customer), true);

  // Sign out and sign back in with email + password
  await signOutCustomer({ storage });
  assert.equal(getCustomerSession({ storage }), null);

  await assert.rejects(
    signInCustomer({ email: 'carlo.test@aquabest.ph', password: 'WrongPassword1' }, { storage, forceLocal: true }),
    /Incorrect email address or password/
  );

  const signedIn = await signInCustomer(
    { email: 'carlo.test@aquabest.ph', password: 'WaterPass2026' },
    { storage, forceLocal: true }
  );
  assert.equal(signedIn.requiresVerification, false);
  assert.equal(canCustomerPlaceOrder(signedIn.customer), true);
  assert.equal(getCustomerSession({ storage }).email, 'carlo.test@aquabest.ph');
});
