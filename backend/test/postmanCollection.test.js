import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('Postman collection is valid JSON and includes the primary API groups', () => {
  const contents = readFileSync(new URL('../../postman_collection.json', import.meta.url), 'utf8');
  const collection = JSON.parse(contents);

  assert.equal(collection.info.name, 'SocietyEase API');
  assert.ok(collection.item.some((group) => group.name === 'Authentication'));
  assert.ok(collection.item.some((group) => group.name === 'Bookings'));
});
