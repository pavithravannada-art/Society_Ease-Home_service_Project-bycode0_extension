import test from 'node:test';
import assert from 'node:assert/strict';
import { registerSchema } from '../src/validators/auth.js';
import { bookingCreateSchema } from '../src/validators/booking.js';

const bookingFields = {
  block: 'A',
  flatNumber: '402',
  bookingDate: '2026-01-15',
  timeSlot: '09:00-12:00',
  vendorOrMoverName: 'Example Vendor',
  contactPhone: '5551234567',
};

test('resident registration requires a valid email, password, block, and flat', () => {
  const valid = registerSchema.safeParse({
    name: 'Resident',
    email: 'resident@example.com',
    password: 'secure-password',
    phone: '5551234567',
    block: 'A',
    flatNumber: '402',
  });
  const missingFlat = registerSchema.safeParse({
    name: 'Resident',
    email: 'resident@example.com',
    password: 'secure-password',
    phone: '5551234567',
    block: 'A',
  });

  assert.equal(valid.success, true);
  assert.equal(missingFlat.success, false);
});

test('electronics booking accepts electronics-specific details', () => {
  const result = bookingCreateSchema.safeParse({
    ...bookingFields,
    bookingType: 'ELECTRONICS',
    electronicsDetails: { itemType: 'AC', quantity: 1 },
  });

  assert.equal(result.success, true);
});

test('shifting booking accepts shifting-specific details', () => {
  const result = bookingCreateSchema.safeParse({
    ...bookingFields,
    bookingType: 'SHIFTING',
    shiftingDetails: { moveType: 'Move-Out', estimatedBoxes: 10 },
  });

  assert.equal(result.success, true);
});

test('booking type cannot be combined with the other type details', () => {
  const result = bookingCreateSchema.safeParse({
    ...bookingFields,
    bookingType: 'ELECTRONICS',
    electronicsDetails: { itemType: 'AC' },
    shiftingDetails: { moveType: 'Move-Out', estimatedBoxes: 10 },
  });

  assert.equal(result.success, false);
});
