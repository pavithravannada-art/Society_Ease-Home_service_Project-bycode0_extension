import test from 'node:test';
import assert from 'node:assert/strict';
import { getSlotCapacity, hasMoveOutClearance } from '../src/services/bookingRules.js';
import { canTransitionService, serviceSlaHours } from '../src/services/statusTransitions.js';

test('slot capacities match the shifting lock and electronics cap', () => {
  assert.equal(getSlotCapacity('SHIFTING'), 1);
  assert.equal(getSlotCapacity('ELECTRONICS'), 2);
});

test('move-out approval requires every clearance item', () => {
  const booking = {
    bookingType: 'SHIFTING',
    shiftingDetails: {
      moveType: 'Move-Out',
      clearance: {
        duesCleared: true,
        noPendingComplaints: true,
        liftSlotConfirmed: false,
      },
    },
  };
  assert.equal(hasMoveOutClearance(booking), false);
  booking.shiftingDetails.clearance.liftSlotConfirmed = true;
  assert.equal(hasMoveOutClearance(booking), true);
});

test('service transitions prevent skipping assignment and resolution', () => {
  assert.equal(canTransitionService('Open', 'Closed'), false);
  assert.equal(canTransitionService('Open', 'Assigned'), true);
  assert.equal(canTransitionService('Resolved', 'Closed'), true);
});

test('service SLAs are shortest for urgent requests', () => {
  assert.ok(serviceSlaHours('Urgent') < serviceSlaHours('High'));
});
